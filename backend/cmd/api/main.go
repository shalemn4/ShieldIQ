package main

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// TenantHeaderMiddleware checks for the required multi-tenant org identifier
func TenantHeaderMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetHeader("X-ShieldIQ-Tenant-ID")
		if tenantID == "" {
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": "Missing X-ShieldIQ-Tenant-ID header. Multi-tenant access verification failed.",
			})
			c.Abort()
			return
		}
		c.Set("tenantId", tenantID)
		c.Next()
	}
}

// CORSMiddleware sets up standard CORS configs
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With, X-ShieldIQ-Tenant-ID")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, PATCH, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func main() {
	// Configure router
	r := gin.New()
	r.Use(gin.Logger())
	r.Use(gin.Recovery())
	r.Use(CORSMiddleware())

	// Health probes
	r.GET("/healthz", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":      "healthy",
			"timestamp":   time.Now().Format(time.RFC3339),
			"version":     "1.0.0",
			"environment": "production",
		})
	})

	// Protected routes v1
	v1 := r.Group("/api/v1")
	v1.Use(TenantHeaderMiddleware())
	{
		// Campaigns endpoints
		campaigns := v1.Group("/campaigns")
		{
			campaigns.GET("", getCampaigns)
			campaigns.POST("", createCampaign)
			campaigns.GET("/:id", getCampaignByID)
			campaigns.PATCH("/:id", updateCampaign)
			campaigns.DELETE("/:id", deleteCampaign)
			campaigns.GET("/:id/recipients", getCampaignRecipients)
		}

		// Templates endpoints
		templates := v1.Group("/templates")
		{
			templates.GET("", getTemplates)
			templates.POST("", createTemplate)
			templates.PATCH("/:id", updateTemplate)
		}

		// Analytics endpoints
		analytics := v1.Group("/analytics")
		{
			analytics.GET("/dashboard", getDashboardMetrics)
			analytics.GET("/risk-summary", getRiskSummary)
			analytics.GET("/departments", getDepartmentRiskSummary)
		}

		// Organizations endpoints
		orgs := v1.Group("/organizations")
		{
			orgs.GET("/current", getOrganizationCurrent)
			orgs.PATCH("/current", updateOrganizationCurrent)
		}
	}

	log.Println("ShieldIQ Go API Gateway launching on port :8080...")
	if err := r.Run(":8080"); err != nil {
		log.Fatalf("Server startup failed: %v", err)
	}
}

// Mock Handlers for schema demonstration
func getCampaigns(c *gin.Context) {
	tenantID, _ := c.Get("tenantId")
	c.JSON(http.StatusOK, gin.H{"tenantId": tenantID, "campaigns": []interface{}{}})
}

func createCampaign(c *gin.Context) {
	c.JSON(http.StatusCreated, gin.H{"status": "campaign scheduled"})
}

func getCampaignByID(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, gin.H{"campaignId": id, "name": "MFA Test"})
}

func updateCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "campaign details patched"})
}

func deleteCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "campaign archived and deleted"})
}

func getCampaignRecipients(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"recipients": []interface{}{}})
}

func getTemplates(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"templates": []interface{}{}})
}

func createTemplate(c *gin.Context) {
	c.JSON(http.StatusCreated, gin.H{"status": "email template published"})
}

func updateTemplate(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "template blocks updated"})
}

func getDashboardMetrics(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"averageClickRate":   14.6,
		"averageReportRate":  52.8,
		"organizationRisk":   34,
		"highRiskCount":      8,
		"activeDrills":       1,
	})
}

func getRiskSummary(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"riskTrends": []interface{}{}})
}

func getDepartmentRiskSummary(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"departments": []interface{}{}})
}

func getOrganizationCurrent(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"organizationName": "Apex Cyber Corp"})
}

func updateOrganizationCurrent(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "tenant profile settings saved"})
}
