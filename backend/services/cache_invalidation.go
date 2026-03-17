package services

import (
	"context"
	"datawiz/backend/models"

	"gorm.io/gorm"
)

func InvalidateDatasourceCache(ctx context.Context, database *gorm.DB, cache *CacheService, datasourceID string) error {
	var metas []models.QueryCacheMeta
	if err := database.WithContext(ctx).Where("datasource_id = ?", datasourceID).Find(&metas).Error; err != nil {
		return err
	}

	keys := make([]string, 0, len(metas))
	for _, meta := range metas {
		keys = append(keys, meta.CacheKey)
	}

	if err := cache.DeleteKeys(ctx, keys...); err != nil {
		return err
	}

	return database.WithContext(ctx).Where("datasource_id = ?", datasourceID).Delete(&models.QueryCacheMeta{}).Error
}
