package api

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

const (
	contextUserIDKey   = "user_id"
	contextUsernameKey = "username"
)

func (s *Server) authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if header == "" || !strings.HasPrefix(strings.ToLower(header), "bearer ") {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "missing bearer token"})
			c.Abort()
			return
		}

		token := strings.TrimSpace(header[7:])
		claims, err := s.Auth.ParseToken(token)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			c.Abort()
			return
		}

		c.Set(contextUserIDKey, claims.UserID)
		c.Set(contextUsernameKey, claims.Username)
		c.Next()
	}
}

func currentUserID(c *gin.Context) string {
	value, _ := c.Get(contextUserIDKey)
	userID, _ := value.(string)
	return userID
}

func currentUsername(c *gin.Context) string {
	value, _ := c.Get(contextUsernameKey)
	username, _ := value.(string)
	return username
}
