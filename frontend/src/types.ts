export type DataframeColumnType = 'string' | 'number' | 'boolean' | 'datetime' | 'json'

export type DataframeColumn = {
  name: string
  type: DataframeColumnType
}

export type DataframeMeta = {
  row_count: number
  elapsed_ms: number
  cached: boolean
}

export type DataFrame = {
  columns: DataframeColumn[]
  rows: unknown[][]
  meta: DataframeMeta
}

export type User = {
  id: string
  username: string
}

export type LoginResponse = {
  token: string
  user: User
}

export type Datasource = {
  id: string
  name: string
  type: 'postgres' | 'opensearch'
  created_at: string
  updated_at: string
}

export type Dashboard = {
  id: string
  name: string
  layout_json: string
  created_by: string
  created_at: string
  updated_at: string
}

export type Chart = {
  id: string
  dashboard_id?: string
  name: string
  type: string
  datasource_id: string
  query_type: 'sql' | 'os_dsl'
  query_text: string
  config_json: string
  created_by: string
  created_at: string
  updated_at: string
}

export type DashboardDetailResponse = {
  dashboard: Dashboard
  charts: Chart[]
}

export type ChartConfig = {
  xField: string
  yField: string
  seriesType: 'line' | 'area' | 'bar' | 'horizontal_bar' | 'scatter' | 'pie' | 'donut' | 'table'
  title?: string
}

export type DashboardWidget = {
  chart_id: string
  x: number
  y: number
  w: number
  h: number
}

export type DashboardLayout = {
  widgets: DashboardWidget[]
}
