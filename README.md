# ShieldIQ — Enterprise Security Awareness & Human Risk Intelligence Platform

ShieldIQ is a production-grade B2B SaaS Human Risk Management platform designed for CISOs, security administrators, and IT professionals to deploy phishing simulation campaigns, monitor employee vulnerability scoring, and manage security awareness coursework.

---

## 1. Product Overview

ShieldIQ monitors organizational vulnerability metrics using a weighted behavioral risk scoring system. Security teams use the platform to:
- Deploy simulated phishing drills across corporate emails.
- Identify "Critical" risk targets based on email interaction histories.
- Sync mandatory training courses to address specific failure points.
- Query system logs using search tools.
- Assess business risks across departments (Engineering, HR, Finance, Marketing, Operations).

---

## 2. Platform Architecture

### Frontend Directory Hierarchy (Feature-Based)
The application utilizes Svelte 5 and SvelteKit 2 structured in modular domain scopes:
- [src/lib/features/dashboard/](file:///c:/shalem/Projects/ShieldIQ/src/routes/+page.svelte): Layout charts, posture summaries, and health status indicators.
- [src/lib/features/campaigns/](file:///c:/shalem/Projects/ShieldIQ/src/lib/features/campaigns/CampaignCard.svelte): Campaign summary lists, stats, and recipient matrices.
- [src/lib/features/employees/](file:///c:/shalem/Projects/ShieldIQ/src/lib/features/employees/UserRiskDrawer.svelte): User directories, history timelines, and profile drawers.
- [src/lib/features/email-builder/](file:///c:/shalem/Projects/ShieldIQ/src/lib/features/email-builder/EmailBuilder.svelte): visual block canvas editor with threat tooltips overlays.
- [src/lib/features/training/](file:///c:/shalem/Projects/ShieldIQ/src/routes/training/+page.svelte): Security courses list and compliance event triggers.
- [src/lib/features/insights/](file:///c:/shalem/Projects/ShieldIQ/src/routes/insights/+page.svelte): Predictive risk forecasts and automated recommendations.
- [src/lib/features/audit/](file:///c:/shalem/Projects/ShieldIQ/src/routes/audit/+page.svelte): Compliance activity logs grid.

### Writable & Derived Stores Tree
All analytical calculations are processed inside Svelte derived stores in [src/lib/stores/index.ts](file:///c:/shalem/Projects/ShieldIQ/src/lib/stores/index.ts):
- `campaigns`: List of active and archived simulations.
- `employees`: 150 employees seeded with interaction records.
- `organization`: Active tenant settings and licensing plan (Starter, Growth, Enterprise).
- `auditLogs`: Historical platform configuration records.
- `totalEmployees`: `derived` size of profiles registry.
- `organizationRiskScore`: `derived` average employee risk score.
- `departmentRiskBreakdown`: `derived` risk score averages and clicks grouped by department.

---

## 3. Dynamic Human Risk Engine

Individual employee vulnerability index is calculated in [src/lib/utils/risk-engine.ts](file:///c:/shalem/Projects/ShieldIQ/src/lib/utils/risk-engine.ts) using weighted metrics:

$$\text{Risk Score} = 30 + (\text{Opens} \times 5) + (\text{Clicks} \times 20) + (\text{Credentials} \times 50) - (\text{Reports} \times 25) - (\text{Completed Training} \times 15)$$

- Clamped range: `0 - 100`.
- Severity Categories:
  - `0 - 20`: **Low**
  - `21 - 40`: **Medium**
  - `41 - 70`: **High**
  - `71+`: **Critical**

---

## 4. Backend Go models API Contracts

The backend matches a standard Gin/PostgreSQL layout located in [backend/](file:///c:/shalem/Projects/ShieldIQ/backend/cmd/api/main.go):
- [backend/internal/models/models.go](file:///c:/shalem/Projects/ShieldIQ/backend/internal/models/models.go): Defines `Organization`, `User`, `Campaign`, `RecipientEvent` schemas with Gorm tags mapping PostgreSQL fields.
- [backend/cmd/api/main.go](file:///c:/shalem/Projects/ShieldIQ/backend/cmd/api/main.go): Configures Gin routers, CORS, and tenant authorization filters (`X-ShieldIQ-Tenant-ID` validation header).

---

## 5. Event-Driven AWS Architecture & Terraform

When an employee performs an action inside an email, events flow through:
1. **Application Load Balancer** forwarding to **ECS Fargate** API.
2. Gin pushes payload to **AWS SQS Queue** (`fifo` ordering).
3. **ECS Daemon Worker** consumes event from SQS.
4. Worker writes raw tracking payload to **DynamoDB** and indexes text fields inside **OpenSearch**.
5. Worker updates SQL records in **PostgreSQL RDS** (incrementing click counters).
6. High severity triggers push alerts to **AWS SNS Topics** (SMS/Webhooks to SOC analysts).

Terraform configurations are detailed inside [docs/cloud_architecture.md](file:///c:/shalem/Projects/ShieldIQ/docs/cloud_architecture.md).

---

## 6. Local Setup Instructions

### Prerequisites
- Node.js `v22.14.0` or higher
- NPM `10.9.2` or higher

### Installation
1. Clone repository workspace and navigate to the project root:
   ```bash
   cd c:/shalem/Projects/ShieldIQ
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development web server:
   ```bash
   npm run dev
   ```
4. Access platform preview at: `http://localhost:5173/`

### Svelte Diagnostics Checks
Verify code compilation and diagnostic parameters:
```bash
npm run check
npm run build
```

---

## 7. Future Roadmap Improvements
- Implement active Okta/Azure Active Directory synchronization endpoints.
- Establish real-time Webhook sockets for instant notification alerts updates.
- Create automated machine learning models to adjust email templates difficulty based on employee risk score drops.
