package query_engine

import (
	"context"
	"datawiz/backend/connectors"
	"datawiz/backend/models"
	"datawiz/backend/pkg/contracts"
	"datawiz/backend/services"
	"fmt"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm/clause"
	"gorm.io/gorm"
)

type Engine struct {
	Registry       *connectors.Registry
	Cache          *services.CacheService
	Database       *gorm.DB
	DefaultMaxRows int
	HardMaxRows    int
	DefaultTimeout int
	HardTimeout    int
}

func NewEngine(
	registry *connectors.Registry,
	cache *services.CacheService,
	database *gorm.DB,
	defaultMaxRows int,
	hardMaxRows int,
	defaultTimeout int,
	hardTimeout int,
) *Engine {
	return &Engine{
		Registry:       registry,
		Cache:          cache,
		Database:       database,
		DefaultMaxRows: defaultMaxRows,
		HardMaxRows:    hardMaxRows,
		DefaultTimeout: defaultTimeout,
		HardTimeout:    hardTimeout,
	}
}

func (e *Engine) NormalizeRequest(req contracts.QueryRequest) contracts.QueryRequest {
	if req.MaxRows <= 0 {
		req.MaxRows = e.DefaultMaxRows
	}
	if req.MaxRows > e.HardMaxRows {
		req.MaxRows = e.HardMaxRows
	}

	if req.TimeoutSec <= 0 {
		req.TimeoutSec = e.DefaultTimeout
	}
	if req.TimeoutSec > e.HardTimeout {
		req.TimeoutSec = e.HardTimeout
	}

	return req
}

func (e *Engine) Execute(
	ctx context.Context,
	userID string,
	datasource models.DataSource,
	datasourceConfig map[string]interface{},
	request contracts.QueryRequest,
) (*contracts.DataFrame, error) {
	request = e.NormalizeRequest(request)

	if err := ValidateQuery(datasource.Type, request); err != nil {
		return nil, err
	}

	cacheKey := BuildCacheKey(datasource.ID, request)
	queryHash := BuildQueryHash(request)

	cachedFrame := &contracts.DataFrame{}
	cacheFound, cacheErr := e.Cache.GetJSON(ctx, cacheKey, cachedFrame)
	if cacheErr == nil && cacheFound {
		cachedFrame.Meta.Cached = true
		cachedFrame.Meta.RowCount = int64(len(cachedFrame.Rows))
		_ = e.recordQueryHistory(ctx, userID, datasource.ID, request, cachedFrame.Meta.ElapsedMS, cachedFrame.Meta.RowCount, true, "")
		return cachedFrame, nil
	}

	connector, err := e.Registry.Get(datasource.Type)
	if err != nil {
		return nil, err
	}

	start := time.Now()
	timeoutCtx, cancel := context.WithTimeout(ctx, time.Duration(request.TimeoutSec)*time.Second)
	defer cancel()

	frame, err := connector.RunQuery(timeoutCtx, datasourceConfig, request)
	elapsed := time.Since(start).Milliseconds()
	if err != nil {
		_ = e.recordQueryHistory(ctx, userID, datasource.ID, request, elapsed, 0, false, err.Error())
		return nil, fmt.Errorf("run query: %w", err)
	}

	frame.Meta.RowCount = int64(len(frame.Rows))
	frame.Meta.ElapsedMS = elapsed
	frame.Meta.Cached = false

	if err := e.Cache.SetJSON(ctx, cacheKey, frame); err == nil {
		_ = e.recordCacheMeta(ctx, datasource.ID, cacheKey, queryHash, e.Cache.TTL())
	}

	_ = e.recordQueryHistory(ctx, userID, datasource.ID, request, elapsed, frame.Meta.RowCount, false, "")
	return frame, nil
}

func (e *Engine) recordQueryHistory(
	ctx context.Context,
	userID string,
	datasourceID string,
	request contracts.QueryRequest,
	durationMS int64,
	rowCount int64,
	cached bool,
	errorMessage string,
) error {
	history := models.QueryHistory{
		ID:           uuid.NewString(),
		DatasourceID: datasourceID,
		QueryType:    request.QueryType,
		QueryText:    request.QueryText,
		DurationMS:   durationMS,
		RowCount:     rowCount,
		Cached:       cached,
		ErrorMessage: errorMessage,
		CreatedBy:    userID,
	}
	return e.Database.WithContext(ctx).Create(&history).Error
}

func (e *Engine) recordCacheMeta(
	ctx context.Context,
	datasourceID string,
	cacheKey string,
	queryHash string,
	ttl time.Duration,
) error {
	meta := models.QueryCacheMeta{
		ID:           uuid.NewString(),
		DatasourceID: datasourceID,
		CacheKey:     cacheKey,
		QueryHash:    queryHash,
		ExpiresAt:    time.Now().Add(ttl),
	}
	return e.Database.WithContext(ctx).
		Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "cache_key"}},
			DoUpdates: clause.AssignmentColumns([]string{"datasource_id", "query_hash", "expires_at"}),
		}).
		Create(&meta).Error
}
