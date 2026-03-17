package db

import (
	"datawiz/backend/models"
	"fmt"

	"gorm.io/gorm"
)

func RunMigrations(database *gorm.DB) error {
	if err := database.Exec("CREATE EXTENSION IF NOT EXISTS pgcrypto").Error; err != nil {
		return fmt.Errorf("create pgcrypto extension: %w", err)
	}

	if err := database.AutoMigrate(
		&models.User{},
		&models.DataSource{},
		&models.Dashboard{},
		&models.Chart{},
		&models.QueryHistory{},
		&models.QueryCacheMeta{},
	); err != nil {
		return fmt.Errorf("auto migrate: %w", err)
	}

	if err := database.Exec(`
		DO $$
		BEGIN
			IF EXISTS (
				SELECT 1
				FROM information_schema.columns
				WHERE table_schema = current_schema()
				AND table_name = 'charts'
				AND column_name = 'dashboard_id'
			) THEN
				ALTER TABLE charts ALTER COLUMN dashboard_id DROP NOT NULL;
			END IF;
		END $$;
	`).Error; err != nil {
		return fmt.Errorf("make charts.dashboard_id nullable: %w", err)
	}

	return nil
}
