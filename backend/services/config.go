package services

import (
	"fmt"
	"os"
	"strconv"
)

type Config struct {
	AppPort          string
	FrontendOrigin   string
	DatabaseURL      string
	RedisURL         string
	JWTSecret        string
	EncryptionSecret string
	AdminUsername    string
	AdminPassword    string
	CacheTTLSec      int
	DefaultMaxRows   int
	HardMaxRows      int
	DefaultTimeout   int
	HardTimeout      int
}

func LoadConfig() (*Config, error) {
	cfg := &Config{
		AppPort:          getEnv("APP_PORT", "8080"),
		FrontendOrigin:   getEnv("FRONTEND_ORIGIN", "http://localhost:5173"),
		DatabaseURL:      getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/datawiz_meta?sslmode=disable"),
		RedisURL:         getEnv("REDIS_URL", "redis://localhost:6379/0"),
		JWTSecret:        getEnv("JWT_SECRET", "dev-jwt-secret"),
		EncryptionSecret: getEnv("ENCRYPTION_SECRET", "dev-encryption-secret"),
		AdminUsername:    getEnv("ADMIN_USERNAME", "admin"),
		AdminPassword:    getEnv("ADMIN_PASSWORD", "admin123"),
		CacheTTLSec:      getEnvAsInt("CACHE_TTL_SEC", 300),
		DefaultMaxRows:   getEnvAsInt("QUERY_DEFAULT_MAX_ROWS", 5000),
		HardMaxRows:      getEnvAsInt("QUERY_MAX_ROWS_HARD", 20000),
		DefaultTimeout:   getEnvAsInt("QUERY_DEFAULT_TIMEOUT_SEC", 30),
		HardTimeout:      getEnvAsInt("QUERY_TIMEOUT_HARD_SEC", 120),
	}

	if cfg.DefaultMaxRows > cfg.HardMaxRows {
		return nil, fmt.Errorf("QUERY_DEFAULT_MAX_ROWS must be <= QUERY_MAX_ROWS_HARD")
	}
	if cfg.DefaultTimeout > cfg.HardTimeout {
		return nil, fmt.Errorf("QUERY_DEFAULT_TIMEOUT_SEC must be <= QUERY_TIMEOUT_HARD_SEC")
	}

	return cfg, nil
}

func getEnv(key, fallback string) string {
	value, ok := os.LookupEnv(key)
	if !ok || value == "" {
		return fallback
	}
	return value
}

func getEnvAsInt(key string, fallback int) int {
	value, ok := os.LookupEnv(key)
	if !ok || value == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}
	return parsed
}
