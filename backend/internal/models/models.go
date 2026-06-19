package models

import (
	"time"
)

// Organization represents a corporate SaaS tenant.
type Organization struct {
	ID                     string    `gorm:"primaryKey;type:varchar(50)" json:"id"`
	Name                   string    `gorm:"type:varchar(100);not null" json:"name"`
	Logo                   string    `gorm:"type:varchar(255)" json:"logo"`
	Plan                   string    `gorm:"type:varchar(20);default:'Starter'" json:"plan"` // Starter, Growth, Enterprise
	RiskThresholdLow       int       `gorm:"default:20" json:"riskThresholdLow"`
	RiskThresholdMedium    int       `gorm:"default:40" json:"riskThresholdMedium"`
	RiskThresholdHigh      int       `gorm:"default:70" json:"riskThresholdHigh"`
	TrainingGracePeriod    int       `gorm:"default:14" json:"trainingGracePeriodDays"`
	CreatedAt              time.Time `json:"createdAt"`
	UpdatedAt              time.Time `json:"updatedAt"`
}

// User represents a platform security administrator/analyst.
type User struct {
	ID             string    `gorm:"primaryKey;type:varchar(50)" json:"id"`
	OrganizationID string    `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	Name           string    `gorm:"type:varchar(100);not null" json:"name"`
	Email          string    `gorm:"type:varchar(100);not null;uniqueIndex" json:"email"`
	Role           string    `gorm:"type:varchar(30);default:'Viewer'" json:"role"` // Owner, Admin, SecurityAnalyst, Manager, Viewer
	Avatar         string    `gorm:"type:varchar(255)" json:"avatar,omitempty"`
	LastLoginAt    time.Time `json:"lastLoginAt"`
	CreatedAt      time.Time `json:"createdAt"`
}

// Department represents an organizational division inside the tenant.
type Department struct {
	ID             uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	OrganizationID string    `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	Name           string    `gorm:"type:varchar(50);not null;uniqueIndex:idx_org_dept" json:"name"`
	CreatedAt      time.Time `json:"createdAt"`
}

// Campaign represents a phishing simulation run.
type Campaign struct {
	ID             string     `gorm:"primaryKey;type:varchar(50)" json:"id"`
	OrganizationID string     `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	Name           string     `gorm:"type:varchar(150);not null" json:"name"`
	Status         string     `gorm:"type:varchar(30);default:'Draft'" json:"status"` // Draft, Scheduled, Running, Completed, Archived
	LaunchDate     *time.Time `json:"launchDate,omitempty"`
	StartedAt      *time.Time `json:"startedAt,omitempty"`
	CompletedAt    *time.Time `json:"completedAt,omitempty"`
	CreatedBy      string     `gorm:"type:varchar(100)" json:"createdBy"`
	TemplateID     string     `gorm:"type:varchar(50);index" json:"templateId"`
	RecipientsSize int        `gorm:"-" json:"recipientsCount"` // calculated transiently
	ClickRate      float64    `gorm:"type:decimal(5,2)" json:"clickRate"`
	ReportRate     float64    `gorm:"type:decimal(5,2)" json:"reportRate"`
	RiskImpact     int        `gorm:"type:integer" json:"riskImpact"`
	CreatedAt      time.Time  `json:"createdAt"`
}

// RecipientEvent models an action performed by an target user (clicks, credentials inputs).
// This structure aligns directly with future SQS event notifications.
type RecipientEvent struct {
	ID             string    `gorm:"primaryKey;type:varchar(50)" json:"id"`
	CampaignID     string    `gorm:"type:varchar(50);not null;index" json:"campaignId"`
	EmployeeEmail  string    `gorm:"type:varchar(100);not null;index" json:"employeeEmail"`
	EventType      string    `gorm:"type:varchar(30);not null" json:"eventType"` // open, click, credential_submit, report
	IPAddress      string    `gorm:"type:varchar(45)" json:"ipAddress"`
	UserAgent      string    `gorm:"type:text" json:"userAgent"`
	Timestamp      time.Time `json:"timestamp"`
}

// EmailTemplate represents email blocks layout definitions.
type EmailTemplate struct {
	ID             string    `gorm:"primaryKey;type:varchar(50)" json:"id"`
	OrganizationID string    `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	Name           string    `gorm:"type:varchar(100);not null" json:"name"`
	Subject        string    `gorm:"type:varchar(200);not null" json:"subject"`
	SenderName     string    `gorm:"type:varchar(100)" json:"senderName"`
	SenderEmail    string    `gorm:"type:varchar(100)" json:"senderEmail"`
	BlocksJSON     string    `gorm:"type:jsonb" json:"blocksJson"` // holds layout block configurations
	IsPublished    bool      `gorm:"default:false" json:"isPublished"`
	CreatedAt      time.Time `json:"createdAt"`
}

// AuditLog captures user administrative actions for compliance tracking.
type AuditLog struct {
	ID             string    `gorm:"primaryKey;type:varchar(50)" json:"id"`
	OrganizationID string    `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	Action         string    `gorm:"type:varchar(50);not null" json:"action"` // Campaign Created, Config Updated...
	PerformedBy    string    `gorm:"type:varchar(100);not null" json:"performedBy"`
	Details        string    `gorm:"type:text" json:"details"`
	IPAddress      string    `gorm:"type:varchar(45)" json:"ipAddress"`
	Timestamp      time.Time `json:"timestamp"`
}

// RiskAssessment caches computed risk trends for employees.
type RiskAssessment struct {
	ID             uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	OrganizationID string    `gorm:"type:varchar(50);not null;index" json:"organizationId"`
	EmployeeEmail  string    `gorm:"type:varchar(100);not null;index" json:"employeeEmail"`
	RiskScore      int       `gorm:"type:integer" json:"riskScore"`
	RiskLevel      string    `gorm:"type:varchar(20)" json:"riskLevel"` // Low, Medium, High, Critical
	CalculatedAt   time.Time `json:"calculatedAt"`
}
