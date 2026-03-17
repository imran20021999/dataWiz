import axios from 'axios'
import type {
  Chart,
  Dashboard,
  DashboardDetailResponse,
  DataFrame,
  Datasource,
  LoginResponse,
} from '../types'
import { authStorage } from './authStorage'

const apiBaseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

const client = axios.create({
  baseURL: apiBaseURL,
  timeout: 60000,
})

client.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export type DatasourceCreatePayload = {
  name: string
  type: 'postgres' | 'opensearch'
  config: Record<string, unknown>
}

export type QueryExecutePayload = {
  datasource_id: string
  query_type: 'sql' | 'os_dsl'
  query_text: string
  max_rows?: number
  timeout_sec?: number
}

export type ChartCreatePayload = {
  name: string
  type: string
  datasource_id: string
  query_type: 'sql' | 'os_dsl'
  query_text: string
  config: Record<string, unknown>
}

export type DashboardCreatePayload = {
  name: string
  layout: { widgets: Array<{ chart_id: string; x: number; y: number; w: number; h: number }> }
}

export const api = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const { data } = await client.post<LoginResponse>('/auth/login', { username, password })
    return data
  },

  async me() {
    const { data } = await client.get('/auth/me')
    return data
  },

  async listDatasources(): Promise<Datasource[]> {
    const { data } = await client.get<Datasource[]>('/datasources')
    return data
  },

  async createDatasource(payload: DatasourceCreatePayload): Promise<Datasource> {
    const { data } = await client.post<Datasource>('/datasources', payload)
    return data
  },

  async updateDatasource(id: string, payload: Partial<DatasourceCreatePayload>) {
    const { data } = await client.patch<Datasource>(`/datasources/${id}`, payload)
    return data
  },

  async deleteDatasource(id: string) {
    await client.delete(`/datasources/${id}`)
  },

  async testDatasource(id: string): Promise<{ ok: boolean; error?: string }> {
    const { data } = await client.post<{ ok: boolean; error?: string }>(`/datasources/${id}/test`)
    return data
  },

  async executeQuery(payload: QueryExecutePayload): Promise<DataFrame> {
    const { data } = await client.post<DataFrame>('/query/execute', payload)
    return data
  },

  async listDashboards(): Promise<Dashboard[]> {
    const { data } = await client.get<Dashboard[]>('/dashboards')
    return data
  },

  async createDashboard(payload: DashboardCreatePayload): Promise<Dashboard> {
    const { data } = await client.post<Dashboard>('/dashboards', payload)
    return data
  },

  async getDashboard(id: string): Promise<DashboardDetailResponse> {
    const { data } = await client.get<DashboardDetailResponse>(`/dashboards/${id}`)
    return data
  },

  async updateDashboard(id: string, payload: Partial<DashboardCreatePayload>) {
    const { data } = await client.patch<Dashboard>(`/dashboards/${id}`, payload)
    return data
  },

  async deleteDashboard(id: string) {
    await client.delete(`/dashboards/${id}`)
  },

  async createChart(payload: ChartCreatePayload): Promise<Chart> {
    const { data } = await client.post<Chart>('/charts', payload)
    return data
  },

  async listCharts(): Promise<Chart[]> {
    const { data } = await client.get<Chart[]>('/charts')
    return data
  },

  async updateChart(id: string, payload: Partial<ChartCreatePayload>) {
    const { data } = await client.patch<Chart>(`/charts/${id}`, payload)
    return data
  },

  async deleteChart(id: string) {
    await client.delete(`/charts/${id}`)
  },
}

export const apiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { error?: string } | undefined)?.error ??
      error.message ??
      'Request failed'
    )
  }
  return 'Request failed'
}
