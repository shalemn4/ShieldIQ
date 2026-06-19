# ShieldIQ — Cloud Architecture & Terraform Infrastructure Documentation

This document describes the multi-tenant AWS event-driven infrastructure, SQS/SNS event broker schemas, and Terraform configuration layouts for **ShieldIQ**.

---

## 1. AWS Event-Driven Topology

When an employee interacts with a simulated phishing email (Opens, Clicks, Enters Credentials, or Reports), the event is processed asynchronously through a durable queue system:

```
[Employee Client Action]
       │ (e.g. click link)
       ▼
[AWS Application Load Balancer]
       │
       ▼
[AWS ECS (Go API - Gin Container)]
       │
       ├─► HTTP Response: redirect to education landing page (low latency)
       │
       └─► (Publish Event Payload asynchronously)
             │
             ▼
      [AWS SQS Queue (phishing-events-queue.fifo)]
             │
             ▼
      [AWS ECS Event Processor (Go worker daemon)]
             │
             ├─► [AWS DynamoDB (Audit log trail write)]
             │
             ├─► [AWS OpenSearch (Fuzzy search indexing)]
             │
             └─► [PostgreSQL RDS (Update relational aggregates: Click rates, risk index)]
                   │
                   └─► (If Click + Credential Submission trigger matches)
                         │
                         ▼
                  [AWS SNS Topic (critical-threat-alerts)]
                         │
                         ├─► SMS Alert (Security Analyst)
                         └─► HTTPS Webhook (Slack/Teams integrations)
```

---

## 2. Event Model Payload Schemas (JSON)

These schemas match the event models handled by our Go workers.

### Email Clicked Event (`EmailClicked`)
```json
{
  "eventId": "evt_click_94002812",
  "organizationId": "org_apex_cyber_01",
  "campaignId": "camp-2",
  "employeeId": "emp-24",
  "eventType": "click",
  "meta": {
    "ipAddress": "104.223.11.45",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "clickedLink": "https://bonus-calculator.hr-apexcorp.com/calculate"
  },
  "timestamp": "2026-06-18T10:45:00Z"
}
```

### Credential Submitted Event (`CredentialSubmitted`)
```json
{
  "eventId": "evt_cred_09400213",
  "organizationId": "org_apex_cyber_01",
  "campaignId": "camp-2",
  "employeeId": "emp-24",
  "eventType": "credential_submit",
  "meta": {
    "ipAddress": "104.223.11.45",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "formFieldCount": 2,
    "hasPassword": true
  },
  "timestamp": "2026-06-18T10:45:12Z"
}
```

---

## 3. Terraform Directory Layout

We manage our AWS resources using modular Terraform configurations structured for multi-environment scalability (dev, staging, prod):

```
terraform/
├── environments/
│   ├── dev/
│   │   ├── main.tf                 # Environment setup calling modules
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── prod/
│       ├── main.tf
│       ├── terraform.tfvars
│       └── backend.tf              # S3 State Locking configuration
├── modules/
│   ├── networking/
│   │   ├── vpc.tf                  # Multi-AZ public/private subnets
│   │   ├── security_groups.tf
│   │   └── variables.tf
│   ├── database/
│   │   ├── rds_postgres.tf         # Multi-AZ relational databases
│   │   ├── dynamodb.tf             # DynamoDB billing-on-demand tables
│   │   └── variables.tf
│   ├── compute/
│   │   ├── ecs_cluster.tf          # ECS Fargate clusters
│   │   ├── ecs_services.tf         # Web API and worker container services
│   │   └── variables.tf
│   ├── queues/
│   │   ├── sqs.tf                  # FIFO queues with Dead Letter Queues (DLQ)
│   │   ├── sns.tf                  # SNS notification topics & subscriptions
│   │   └── variables.tf
│   └── search/
│       ├── opensearch.tf           # AWS OpenSearch clusters
│       └── variables.tf
```

### Sample SQS & SNS Module Code (`modules/queues/sqs.tf`)
```hcl
resource "aws_sqs_queue" "phishing_events_queue" {
  name                        = "phishing-events-queue-${var.environment}.fifo"
  fifo_queue                  = true
  content_based_deduplication = true
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.phishing_events_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "phishing_events_dlq" {
  name       = "phishing-events-dlq-${var.environment}.fifo"
  fifo_queue = true
}

resource "aws_sns_topic" "threat_alerts" {
  name = "threat-alerts-topic-${var.environment}"
}

resource "aws_sns_topic_subscription" "analyst_email" {
  topic_arn = aws_sns_topic.threat_alerts.arn
  protocol  = "email"
  endpoint  = var.security_alert_email
}
```
