package api

import (
	"datawiz/backend/models"
	"encoding/json"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type dashboardPayload struct {
	Name   string      `json:"name" binding:"required"`
	Layout interface{} `json:"layout" binding:"required"`
}

type dashboardUpdatePayload struct {
	Name   *string     `json:"name"`
	Layout interface{} `json:"layout"`
}

func (s *Server) createDashboard(c *gin.Context) {
	var payload dashboardPayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid dashboard payload"})
		return
	}

	layoutJSON, err := toJSON(payload.Layout)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid dashboard layout"})
		return
	}

	dashboard := models.Dashboard{
		ID:         uuid.NewString(),
		Name:       payload.Name,
		LayoutJSON: layoutJSON,
		CreatedBy:  currentUserID(c),
	}

	if err := s.Database.Create(&dashboard).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create dashboard"})
		return
	}

	c.JSON(http.StatusCreated, dashboard)
}

func (s *Server) listDashboards(c *gin.Context) {
	var dashboards []models.Dashboard
	if err := s.Database.Where("created_by = ?", currentUserID(c)).Order("updated_at DESC").Find(&dashboards).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list dashboards"})
		return
	}
	c.JSON(http.StatusOK, dashboards)
}

func (s *Server) getDashboard(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var dashboard models.Dashboard
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&dashboard).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "dashboard not found"})
		return
	}

	var charts []models.Chart
	if err := s.Database.Where("created_by = ?", userID).Order("created_at ASC").Find(&charts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load dashboard charts"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"dashboard": dashboard, "charts": charts})
}

func (s *Server) updateDashboard(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var dashboard models.Dashboard
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&dashboard).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "dashboard not found"})
		return
	}

	var payload dashboardUpdatePayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid dashboard update payload"})
		return
	}

	if payload.Name != nil {
		dashboard.Name = *payload.Name
	}
	if payload.Layout != nil {
		layoutJSON, err := toJSON(payload.Layout)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid layout payload"})
			return
		}
		dashboard.LayoutJSON = layoutJSON
	}

	if err := s.Database.Save(&dashboard).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update dashboard"})
		return
	}

	c.JSON(http.StatusOK, dashboard)
}

func (s *Server) deleteDashboard(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var dashboard models.Dashboard
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&dashboard).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "dashboard not found"})
		return
	}

	if err := s.Database.Delete(&dashboard).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete dashboard"})
		return
	}

	c.Status(http.StatusNoContent)
}

func toJSON(value interface{}) (string, error) {
	payload, err := json.Marshal(value)
	if err != nil {
		return "", err
	}
	return string(payload), nil
}
