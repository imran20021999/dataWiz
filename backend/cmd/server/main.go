package main

import (
	"datawiz/backend/api"
	"datawiz/backend/connectors"
	"datawiz/backend/db"
	"datawiz/backend/query_engine"
	"datawiz/backend/services"
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	cfg, err := services.LoadConfig()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}

	database, err := gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		log.Fatalf("connect postgres: %v", err)
	}

	if err := db.RunMigrations(database); err != nil {
		log.Fatalf("run migrations: %v", err)
	}

	if err := services.SeedAdminUser(database, cfg.AdminUsername, cfg.AdminPassword); err != nil {
		log.Fatalf("seed admin user: %v", err)
	}

	cache, err := services.NewCacheService(cfg.RedisURL, cfg.CacheTTLSec)
	if err != nil {
		log.Fatalf("init cache: %v", err)
	}

	registry := connectors.NewRegistry()
	registry.Register("postgres", connectors.NewPostgresConnector())
	registry.Register("opensearch", connectors.NewOpenSearchConnector())

	engine := query_engine.NewEngine(
		registry,
		cache,
		database,
		cfg.DefaultMaxRows,
		cfg.HardMaxRows,
		cfg.DefaultTimeout,
		cfg.HardTimeout,
	)

	authService := services.NewAuthService(cfg.JWTSecret)
	cryptoService := services.NewCryptoService(cfg.EncryptionSecret)

	server := api.NewServer(database, cfg, authService, cryptoService, cache, engine, registry)
	addr := fmt.Sprintf(":%s", cfg.AppPort)
	log.Printf("DataWiz backend listening on %s", addr)
	if err := server.Router.Run(addr); err != nil {
		log.Fatalf("run server: %v", err)
	}
}
