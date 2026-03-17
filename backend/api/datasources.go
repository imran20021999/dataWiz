package api

import (
	"context"
	"datawiz/backend/models"
	"datawiz/backend/services"
	"encoding/json"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type datasourcePayload struct {
	Name   string                 `json:"name" binding:"required"`
	Type   string                 `json:"type" binding:"required"`
	Config map[string]interface{} `json:"config" binding:"required"`
}

type datasourceUpdatePayload struct {
	Name   *string                `json:"name"`
	Config map[string]interface{} `json:"config"`
}

type datasourceResponse struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Type      string `json:"type"`
	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}

func (s *Server) createDatasource(c *gin.Context) {
	var payload datasourcePayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid datasource payload"})
		return
	}
	if payload.Type != "postgres" && payload.Type != "opensearch" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "datasource type must be postgres or opensearch"})
		return
	}

	encryptedConfig, err := encryptConfig(s, payload.Config)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid datasource config"})
		return
	}

	datasource := models.DataSource{
		ID:        uuid.NewString(),
		Name:      payload.Name,
		Type:      payload.Type,
		ConfigEnc: encryptedConfig,
		CreatedBy: currentUserID(c),
	}

	if err := s.Database.Create(&datasource).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create datasource"})
		return
	}

	c.JSON(http.StatusCreated, datasourceToResponse(datasource))
}

func (s *Server) listDatasources(c *gin.Context) {
	var datasources []models.DataSource
	if err := s.Database.Where("created_by = ?", currentUserID(c)).Order("created_at DESC").Find(&datasources).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list datasources"})
		return
	}

	responses := make([]datasourceResponse, 0, len(datasources))
	for _, datasource := range datasources {
		responses = append(responses, datasourceToResponse(datasource))
	}
	c.JSON(http.StatusOK, responses)
}

func (s *Server) updateDatasource(c *gin.Context) {
	id := c.Param("id")

	var datasource models.DataSource
	if err := s.Database.Where("id = ? AND created_by = ?", id, currentUserID(c)).First(&datasource).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "datasource not found"})
		return
	}

	var payload datasourceUpdatePayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid update payload"})
		return
	}

	if payload.Name != nil {
		datasource.Name = *payload.Name
	}

	if payload.Config != nil {
		encryptedConfig, err := encryptConfig(s, payload.Config)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid datasource config"})
			return
		}
		datasource.ConfigEnc = encryptedConfig
	}

	if err := s.Database.Save(&datasource).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update datasource"})
		return
	}

	_ = services.InvalidateDatasourceCache(c.Request.Context(), s.Database, s.Cache, datasource.ID)
	c.JSON(http.StatusOK, datasourceToResponse(datasource))
}

func (s *Server) deleteDatasource(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var datasource models.DataSource
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&datasource).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "datasource not found"})
		return
	}

	if err := services.InvalidateDatasourceCache(c.Request.Context(), s.Database, s.Cache, datasource.ID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to invalidate cache"})
		return
	}

	if err := s.Database.Where("datasource_id = ? AND created_by = ?", datasource.ID, userID).Delete(&models.Chart{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to cleanup charts"})
		return
	}

	if err := s.Database.Delete(&datasource).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete datasource"})
		return
	}

	c.Status(http.StatusNoContent)
}

func (s *Server) testDatasource(c *gin.Context) {
	id := c.Param("id")
	userID := currentUserID(c)

	var datasource models.DataSource
	if err := s.Database.Where("id = ? AND created_by = ?", id, userID).First(&datasource).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "datasource not found"})
		return
	}

	cfg, err := decryptConfig(s, datasource.ConfigEnc)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to decode datasource config"})
		return
	}

	connector, err := s.Registry.Get(datasource.Type)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctx := context.Background()
	if err := connector.Ping(ctx, cfg); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func encryptConfig(s *Server, config map[string]interface{}) (string, error) {
	payload, err := json.Marshal(config)
	if err != nil {
		return "", err
	}
	return s.Crypto.Encrypt(payload)
}

func decryptConfig(s *Server, encrypted string) (map[string]interface{}, error) {
	plaintext, err := s.Crypto.Decrypt(encrypted)
	if err != nil {
		return nil, err
	}
	result := map[string]interface{}{}
	if err := json.Unmarshal(plaintext, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func datasourceToResponse(datasource models.DataSource) datasourceResponse {
	return datasourceResponse{
		ID:        datasource.ID,
		Name:      datasource.Name,
		Type:      datasource.Type,
		CreatedAt: datasource.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt: datasource.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}
