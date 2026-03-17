package api

import (
	"datawiz/backend/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type chartPayload struct {
	Name         string      `json:"name" binding:"required"`
	Type         string      `json:"type" binding:"required"`
	DatasourceID string      `json:"datasource_id" binding:"required"`
	QueryType    string      `json:"query_type" binding:"required"`
	QueryText    string      `json:"query_text" binding:"required"`
	Config       interface{} `json:"config" binding:"required"`
}

type chartUpdatePayload struct {
	Name         *string     `json:"name"`
	Type         *string     `json:"type"`
	DatasourceID *string     `json:"datasource_id"`
	QueryType    *string     `json:"query_type"`
	QueryText    *string     `json:"query_text"`
	Config       interface{} `json:"config"`
}

func (s *Server) createChart(c *gin.Context) {
	var payload chartPayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid chart payload"})
		return
	}

	userID := currentUserID(c)
	if !s.datasourceExists(payload.DatasourceID, userID) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "datasource not found"})
		return
	}

	configJSON, err := toJSON(payload.Config)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid chart config"})
		return
	}

	chart := models.Chart{
		ID:           uuid.NewString(),
		Name:         payload.Name,
		Type:         payload.Type,
		DatasourceID: payload.DatasourceID,
		QueryType:    payload.QueryType,
		QueryText:    payload.QueryText,
		ConfigJSON:   configJSON,
		CreatedBy:    userID,
	}

	if err := s.Database.Create(&chart).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create chart"})
		return
	}
	c.JSON(http.StatusCreated, chart)
}

func (s *Server) listCharts(c *gin.Context) {
	userID := currentUserID(c)

	var charts []models.Chart
	if err := s.Database.Where("created_by = ?", userID).Order("updated_at DESC").Find(&charts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list charts"})
		return
	}

	c.JSON(http.StatusOK, charts)
}

func (s *Server) updateChart(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var chart models.Chart
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&chart).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "chart not found"})
		return
	}

	var payload chartUpdatePayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid chart update payload"})
		return
	}

	if payload.Name != nil {
		chart.Name = *payload.Name
	}
	if payload.Type != nil {
		chart.Type = *payload.Type
	}
	if payload.DatasourceID != nil {
		if !s.datasourceExists(*payload.DatasourceID, userID) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "datasource not found"})
			return
		}
		chart.DatasourceID = *payload.DatasourceID
	}
	if payload.QueryType != nil {
		chart.QueryType = *payload.QueryType
	}
	if payload.QueryText != nil {
		chart.QueryText = *payload.QueryText
	}
	if payload.Config != nil {
		configJSON, err := toJSON(payload.Config)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid chart config"})
			return
		}
		chart.ConfigJSON = configJSON
	}

	if err := s.Database.Save(&chart).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update chart"})
		return
	}
	c.JSON(http.StatusOK, chart)
}

func (s *Server) deleteChart(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).Delete(&models.Chart{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete chart"})
		return
	}
	c.Status(http.StatusNoContent)
}

func (s *Server) datasourceExists(id, userID string) bool {
	var count int64
	err := s.Database.Model(&models.DataSource{}).Where("id = ? AND created_by = ?", id, userID).Count(&count).Error
	return err == nil && count > 0
}
