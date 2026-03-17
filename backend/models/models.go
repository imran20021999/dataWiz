package models

import "time"

type User struct {
	ID           string    `gorm:"type:uuid;primaryKey" json:"id"`
	Username     string    `gorm:"uniqueIndex;size:120;not null" json:"username"`
	PasswordHash string    `gorm:"size:255;not null" json:"-"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type DataSource struct {
	ID        string    `gorm:"type:uuid;primaryKey" json:"id"`
	Name      string    `gorm:"size:200;not null" json:"name"`
	Type      string    `gorm:"size:40;not null;index" json:"type"`
	ConfigEnc string    `gorm:"type:text;not null" json:"-"`
	CreatedBy string    `gorm:"type:uuid;not null;index" json:"created_by"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Dashboard struct {
	ID         string    `gorm:"type:uuid;primaryKey" json:"id"`
	Name       string    `gorm:"size:220;not null" json:"name"`
	LayoutJSON string    `gorm:"type:text;not null" json:"layout_json"`
	CreatedBy  string    `gorm:"type:uuid;not null;index" json:"created_by"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type Chart struct {
	ID           string    `gorm:"type:uuid;primaryKey" json:"id"`
	DashboardID  *string   `gorm:"type:uuid;index" json:"dashboard_id,omitempty"`
	Name         string    `gorm:"size:220;not null" json:"name"`
	Type         string    `gorm:"size:80;not null" json:"type"`
	DatasourceID string    `gorm:"type:uuid;not null;index" json:"datasource_id"`
	QueryType    string    `gorm:"size:20;not null" json:"query_type"`
	QueryText    string    `gorm:"type:text;not null" json:"query_text"`
	ConfigJSON   string    `gorm:"type:text;not null" json:"config_json"`
	CreatedBy    string    `gorm:"type:uuid;not null;index" json:"created_by"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type QueryHistory struct {
	ID           string    `gorm:"type:uuid;primaryKey" json:"id"`
	DatasourceID string    `gorm:"type:uuid;not null;index" json:"datasource_id"`
	QueryType    string    `gorm:"size:20;not null" json:"query_type"`
	QueryText    string    `gorm:"type:text;not null" json:"query_text"`
	DurationMS   int64     `gorm:"not null" json:"duration_ms"`
	RowCount     int64     `gorm:"not null" json:"row_count"`
	Cached       bool      `gorm:"not null" json:"cached"`
	ErrorMessage string    `gorm:"type:text" json:"error_message"`
	CreatedBy    string    `gorm:"type:uuid;not null;index" json:"created_by"`
	CreatedAt    time.Time `json:"created_at"`
}

type QueryCacheMeta struct {
	ID           string    `gorm:"type:uuid;primaryKey" json:"id"`
	DatasourceID string    `gorm:"type:uuid;not null;index" json:"datasource_id"`
	CacheKey     string    `gorm:"size:128;not null;uniqueIndex" json:"cache_key"`
	QueryHash    string    `gorm:"size:128;not null;index" json:"query_hash"`
	ExpiresAt    time.Time `gorm:"not null" json:"expires_at"`
	CreatedAt    time.Time `json:"created_at"`
}
