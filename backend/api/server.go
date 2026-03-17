package api

import (
	"datawiz/backend/connectors"
	"datawiz/backend/query_engine"
	"datawiz/backend/services"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Server struct {
	Router   *gin.Engine
	Database *gorm.DB
	Config   *services.Config
	Auth     *services.AuthService
	Crypto   *services.CryptoService
	Cache    *services.CacheService
	Engine   *query_engine.Engine
	Registry *connectors.Registry
}

func NewServer(
	database *gorm.DB,
	cfg *services.Config,
	auth *services.AuthService,
	crypto *services.CryptoService,
	cache *services.CacheService,
	engine *query_engine.Engine,
	registry *connectors.Registry,
) *Server {
	router := gin.Default()
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{cfg.FrontendOrigin},
		AllowMethods:     []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Authorization", "Content-Type"},
		AllowCredentials: true,
	}))

	server := &Server{
		Router:   router,
		Database: database,
		Config:   cfg,
		Auth:     auth,
		Crypto:   crypto,
		Cache:    cache,
		Engine:   engine,
		Registry: registry,
	}

	server.registerRoutes()
	return server
}

func (s *Server) registerRoutes() {
	apiV1 := s.Router.Group("/api/v1")
	{
		apiV1.POST("/auth/login", s.login)
		apiV1.GET("/auth/me", s.authMiddleware(), s.me)

		authed := apiV1.Group("")
		authed.Use(s.authMiddleware())
		{
			authed.POST("/datasources", s.createDatasource)
			authed.GET("/datasources", s.listDatasources)
			authed.PATCH("/datasources/:id", s.updateDatasource)
			authed.DELETE("/datasources/:id", s.deleteDatasource)
			authed.POST("/datasources/:id/test", s.testDatasource)

			authed.POST("/query/execute", s.executeQuery)

			authed.POST("/dashboards", s.createDashboard)
			authed.GET("/dashboards", s.listDashboards)
			authed.GET("/dashboards/:id", s.getDashboard)
			authed.PATCH("/dashboards/:id", s.updateDashboard)
			authed.DELETE("/dashboards/:id", s.deleteDashboard)

			authed.POST("/charts", s.createChart)
			authed.GET("/charts", s.listCharts)
			authed.PATCH("/charts/:id", s.updateChart)
			authed.DELETE("/charts/:id", s.deleteChart)
		}
	}
}
