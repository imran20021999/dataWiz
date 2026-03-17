import type { Chart, ChartConfig, DataFrame } from '../types'

export type ChartSeries = ChartConfig['seriesType']

const allowedSeriesTypes: ChartSeries[] = [
  'line',
  'area',
  'bar',
  'horizontal_bar',
  'scatter',
  'pie',
  'donut',
  'table',
]

const allowedSeries = new Set<ChartSeries>(allowedSeriesTypes)

const tryParseJSON = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

const asObject = (value: unknown): Record<string, unknown> | null => {
  if (!value || Array.isArray(value) || typeof value !== 'object') {
    return null
  }
  return value as Record<string, unknown>
}

const decodeConfigObject = (value: unknown): Record<string, unknown> | null => {
  if (typeof value === 'string') {
    return decodeConfigObject(tryParseJSON(value))
  }
  return asObject(value)
}

const getString = (record: Record<string, unknown>, keys: string[]): string => {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim().length > 0) {
      return value
    }
  }
  return ''
}

const toSeries = (value: string): ChartSeries => {
  if (allowedSeries.has(value as ChartSeries)) {
    return value as ChartSeries
  }
  return 'line'
}

export const parseChartConfigJSON = (configJSON: string, fallbackTitle: string): ChartConfig => {
  const decoded = decodeConfigObject(configJSON)
  const source = decodeConfigObject(decoded?.config) ?? decoded ?? {}

  const xField = getString(source, ['xField', 'x_field'])
  const yField = getString(source, ['yField', 'y_field'])
  const seriesValue = getString(source, ['seriesType', 'series_type', 'chartType', 'chart_type', 'type'])
  const title = getString(source, ['title', 'chartTitle', 'chart_title']) || fallbackTitle

  return {
    xField,
    yField,
    seriesType: toSeries(seriesValue),
    title,
  }
}

export const parseChartConfig = (chart: Pick<Chart, 'config_json' | 'name'>): ChartConfig => {
  return parseChartConfigJSON(chart.config_json, chart.name)
}

export const resolveChartFields = (
  frame: DataFrame,
  preferredXField: string,
  preferredYField: string,
  seriesType: ChartSeries,
): Pick<ChartConfig, 'xField' | 'yField'> => {
  if (seriesType === 'table') {
    return { xField: preferredXField, yField: preferredYField }
  }

  const allColumnNames = frame.columns.map((column) => column.name)
  if (allColumnNames.length === 0) {
    return { xField: preferredXField, yField: preferredYField }
  }

  const numericColumnNames = frame.columns
    .filter((column) => column.type === 'number')
    .map((column) => column.name)

  const fallbackX = allColumnNames[0]
  const fallbackY = numericColumnNames[0] ?? allColumnNames[1] ?? fallbackX

  const xField = preferredXField && allColumnNames.includes(preferredXField) ? preferredXField : fallbackX
  const yField =
    (preferredYField && numericColumnNames.includes(preferredYField)) ||
    (preferredYField && numericColumnNames.length === 0 && allColumnNames.includes(preferredYField))
      ? preferredYField
      : fallbackY

  return { xField, yField }
}
