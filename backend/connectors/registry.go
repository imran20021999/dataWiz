package connectors

import "fmt"

type Registry struct {
	connectors map[string]Connector
}

func NewRegistry() *Registry {
	return &Registry{connectors: map[string]Connector{}}
}

func (r *Registry) Register(datasourceType string, connector Connector) {
	r.connectors[datasourceType] = connector
}

func (r *Registry) Get(datasourceType string) (Connector, error) {
	connector, ok := r.connectors[datasourceType]
	if !ok {
		return nil, fmt.Errorf("unsupported datasource type: %s", datasourceType)
	}
	return connector, nil
}
