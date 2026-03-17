package services

import (
	"datawiz/backend/models"
	"fmt"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

func SeedAdminUser(database *gorm.DB, username, password string) error {
	var existing models.User
	err := database.Where("username = ?", username).First(&existing).Error
	if err == nil {
		return nil
	}
	if err != nil && err != gorm.ErrRecordNotFound {
		return fmt.Errorf("check admin user: %w", err)
	}

	hash, err := HashPassword(password)
	if err != nil {
		return fmt.Errorf("hash admin password: %w", err)
	}

	admin := models.User{
		ID:           uuid.NewString(),
		Username:     username,
		PasswordHash: hash,
	}

	if err := database.Create(&admin).Error; err != nil {
		return fmt.Errorf("create admin user: %w", err)
	}

	return nil
}
