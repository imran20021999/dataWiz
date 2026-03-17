package api

import (
	"datawiz/backend/models"
	"datawiz/backend/pkg/contracts"
	"net/http"

	"github.com/gin-gonic/gin"
)

func (s *Server) executeQuery(c *gin.Context) {
	var req contracts.QueryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid query payload"})
		return
	}

	if req.DatasourceID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "datasource_id is required"})
		return
	}

	var datasource models.DataSource
	if err := s.Database.Where("id = ? AND created_by = ?", req.DatasourceID, currentUserID(c)).First(&datasource).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "datasource not found"})
		return
	}

	config, err := decryptConfig(s, datasource.ConfigEnc)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to decode datasource config"})
		return
	}

	frame, err := s.Engine.ExecuteQuery(c.Request.Context(), currentUserID(c), datasource, config, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, frame)
}
