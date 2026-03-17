import ReactECharts from 'echarts-for-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { UI_DATA_DENSITY } from '../../theme/styleConstants'
import type { ChartConfig, DataFrame } from '../../types'

type Props = {
  frame: DataFrame | null
  config: ChartConfig
  height?: number
}

const toNumber = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

const formatCellValue = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value)
}

export const DataChart = ({ frame, config, height = 320 }: Props) => {
  const theme = useTheme()

  if (!frame || !frame.columns.length) {
    return null
  }

  const title = config.title ?? `${config.yField} by ${config.xField}`
  if (config.seriesType === 'table') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, height }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            backgroundColor: 'var(--surface-flat)',
            border: 'none',
            borderRadius: 2,
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {frame.columns.map((column) => (
                  <TableCell key={column.name}>{column.name}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {frame.rows.slice(0, UI_DATA_DENSITY.tablePanelRows).map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.map((value, cellIndex) => (
                    <TableCell key={cellIndex}>{formatCellValue(value)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    )
  }

  const xIndex = frame.columns.findIndex((column) => column.name === config.xField)
  const yIndex = frame.columns.findIndex((column) => column.name === config.yField)
  if (xIndex < 0 || yIndex < 0) {
    return (
      <Box sx={{ height, display: 'grid', placeItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Configure valid X and Y fields to render this chart.
        </Typography>
      </Box>
    )
  }

  const labels: string[] = []
  const numericSeries: number[] = []
  const scatterData: number[][] = []
  const pieData: Array<{ name: string; value: number }> = []

  frame.rows.forEach((row) => {
    const xValue = row[xIndex]
    const yValue = row[yIndex]
    const yNumber = toNumber(yValue)
    if (yNumber === null) {
      return
    }

    const label = String(xValue ?? '')
    labels.push(label)
    numericSeries.push(yNumber)
    pieData.push({ name: label, value: yNumber })

    const xNumber = toNumber(xValue)
    if (xNumber !== null) {
      scatterData.push([xNumber, yNumber])
    }
  })

  const palette = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    '#3a84ff',
    '#17a98f',
    '#f2a843',
    '#9d7dff',
  ]
  const isDark = theme.palette.mode === 'dark'
  const textPrimary = theme.palette.text.primary
  const textSecondary = theme.palette.text.secondary
  const axisLabelColor = alpha(textSecondary, isDark ? 0.92 : 0.86)
  const axisLineColor = alpha(textSecondary, isDark ? 0.36 : 0.3)
  const splitLineColor = alpha(textSecondary, isDark ? 0.2 : 0.12)
  const tooltipBackground = isDark ? alpha('#0c141d', 0.94) : alpha('#ffffff', 0.96)
  const tooltipText = isDark ? '#e7eef7' : '#173246'
  const shouldRotateLabels = labels.length > 8 || labels.some((label) => label.length > 12)
  const areaColor = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: alpha(palette[0], 0.34) },
    { offset: 1, color: alpha(palette[0], 0.04) },
  ])
  const barColor = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: alpha(palette[0], 0.98) },
    { offset: 1, color: alpha(palette[1], 0.8) },
  ])
  const horizontalBarColor = new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: alpha(palette[0], 0.98) },
    { offset: 1, color: alpha(palette[1], 0.8) },
  ])
  const baseTitle = {
    text: title,
    left: 8,
    top: 6,
    textStyle: { fontSize: 13, fontWeight: 700, color: textPrimary },
  } as const
  const baseTooltip = {
    confine: true,
    borderWidth: 0,
    backgroundColor: tooltipBackground,
    textStyle: { color: tooltipText, fontSize: 12 },
    extraCssText: 'backdrop-filter: blur(8px); border-radius: 10px; box-shadow: none;',
  } as const
  const baseGrid = {
    left: 22,
    right: 16,
    top: 54,
    bottom: 28,
    containLabel: true,
  } as const
  const categoryXAxis = {
    type: 'category',
    data: labels,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: axisLineColor } },
    axisLabel: {
      color: axisLabelColor,
      fontSize: 11,
      rotate: shouldRotateLabels ? 24 : 0,
      formatter: (value: string) => (value.length > 16 ? `${value.slice(0, 16)}...` : value),
    },
  } as const
  const valueXAxis = {
    type: 'value',
    axisTick: { show: false },
    axisLine: { lineStyle: { color: axisLineColor } },
    axisLabel: { color: axisLabelColor, fontSize: 11 },
    splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
  } as const
  const valueYAxis = {
    type: 'value',
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: {
      color: axisLabelColor,
      fontSize: 11,
      formatter: (value: number) => formatNumber(value),
    },
    splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
  } as const
  const isPie = config.seriesType === 'pie' || config.seriesType === 'donut'
  const isScatter = config.seriesType === 'scatter'
  const isHorizontalBar = config.seriesType === 'horizontal_bar'
  const isArea = config.seriesType === 'area'
  let option: EChartsOption

  if (isPie) {
    option = {
      color: palette,
      animationDuration: 700,
      animationDurationUpdate: 400,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: theme.typography.fontFamily },
      title: baseTitle,
      tooltip: {
        ...baseTooltip,
        trigger: 'item',
        formatter: (params) => {
          const point = Array.isArray(params) ? params[0] : params
          const name = String(point?.name ?? '')
          const rawValue = Array.isArray(point?.value) ? point.value[1] : point?.value
          const value = toNumber(rawValue) ?? 0
          const percent = typeof point?.percent === 'number' ? point.percent : 0
          return `${name}<br/>${formatNumber(value)} (${percent}%)`
        },
      },
      legend: {
        bottom: 0,
        type: 'scroll',
        textStyle: { color: axisLabelColor, fontSize: 11 },
      },
      series: [
        {
          type: 'pie',
          radius: config.seriesType === 'donut' ? ['52%', '76%'] : '72%',
          center: ['50%', '46%'],
          minAngle: 4,
          data: pieData,
          itemStyle: {
            borderWidth: 2,
            borderColor: isDark ? '#111a22' : '#f8fbfe',
            borderRadius: 6,
          },
          label: {
            color: axisLabelColor,
            fontSize: 11,
            formatter: '{b}: {d}%',
          },
          labelLine: {
            length: 10,
            length2: 8,
            lineStyle: { color: axisLineColor },
          },
          emphasis: {
            scale: true,
            scaleSize: 6,
            itemStyle: {
              shadowBlur: 8,
              shadowOffsetX: 0,
              shadowColor: alpha(palette[0], 0.24),
            },
          },
        },
      ],
    }
  } else if (isScatter) {
    option = {
      color: palette,
      animationDuration: 650,
      animationDurationUpdate: 380,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: theme.typography.fontFamily },
      title: baseTitle,
      tooltip: {
        ...baseTooltip,
        trigger: 'item',
        formatter: (params) => {
          const point = Array.isArray(params) ? params[0] : params
          const rawValue = point?.value
          const x = Array.isArray(rawValue) ? (toNumber(rawValue[0]) ?? 0) : 0
          const y = Array.isArray(rawValue) ? (toNumber(rawValue[1]) ?? 0) : 0
          return `${config.xField}: ${formatNumber(x)}<br/>${config.yField}: ${formatNumber(y)}`
        },
      },
      grid: baseGrid,
      xAxis: {
        ...valueXAxis,
        name: config.xField,
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: { color: axisLabelColor, fontSize: 11 },
      },
      yAxis: {
        ...valueYAxis,
        name: config.yField,
        nameTextStyle: { color: axisLabelColor, fontSize: 11 },
      },
      series: [
        {
          type: 'scatter',
          data: scatterData,
          symbolSize: (value: unknown) => {
            const yValue = Array.isArray(value) ? (toNumber(value[1]) ?? 0) : (toNumber(value) ?? 0)
            const y = Math.abs(yValue)
            return Math.max(8, Math.min(18, Math.sqrt(y) + 6))
          },
          itemStyle: {
            color: alpha(palette[0], 0.84),
            borderColor: alpha(palette[1], 0.92),
            borderWidth: 1.5,
          },
          emphasis: {
            scale: true,
            itemStyle: {
              color: palette[0],
              borderWidth: 2,
            },
          },
        },
      ],
    }
  } else if (isHorizontalBar) {
    option = {
      color: palette,
      animationDuration: 600,
      animationDurationUpdate: 340,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: theme.typography.fontFamily },
      title: baseTitle,
      tooltip: {
        ...baseTooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      grid: baseGrid,
      xAxis: {
        ...valueXAxis,
        name: config.yField,
        nameTextStyle: { color: axisLabelColor, fontSize: 11 },
      },
      yAxis: {
        type: 'category',
        data: labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: axisLineColor } },
        axisLabel: {
          color: axisLabelColor,
          fontSize: 11,
          interval: 0,
          formatter: (value: string) => (value.length > 20 ? `${value.slice(0, 20)}...` : value),
        },
      },
      series: [
        {
          type: 'bar',
          data: numericSeries,
          barMaxWidth: 22,
          itemStyle: {
            color: horizontalBarColor,
            borderRadius: [0, 8, 8, 0],
          },
        },
      ],
    }
  } else if (isArea) {
    option = {
      color: palette,
      animationDuration: 650,
      animationDurationUpdate: 380,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: theme.typography.fontFamily },
      title: baseTitle,
      tooltip: {
        ...baseTooltip,
        trigger: 'axis',
        axisPointer: {
          type: 'line',
          lineStyle: { color: alpha(palette[0], 0.5), width: 1 },
        },
      },
      grid: baseGrid,
      xAxis: categoryXAxis,
      yAxis: {
        ...valueYAxis,
        name: config.yField,
        nameTextStyle: { color: axisLabelColor, fontSize: 11 },
      },
      series: [
        {
          type: 'line',
          data: numericSeries,
          smooth: 0.35,
          showSymbol: numericSeries.length <= 45,
          symbol: 'circle',
          symbolSize: 5,
          lineStyle: { width: 2.5, color: palette[0] },
          areaStyle: { color: areaColor },
          itemStyle: {
            color: palette[0],
            borderWidth: 1.5,
            borderColor: isDark ? '#111a22' : '#ffffff',
          },
        },
      ],
    }
  } else {
    const seriesType = config.seriesType === 'bar' ? 'bar' : 'line'
    const lineSeries = {
      type: 'line' as const,
      data: numericSeries,
      smooth: 0.3,
      showSymbol: numericSeries.length <= 50,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { width: 2.5, color: palette[0] },
      itemStyle: {
        color: palette[0],
        borderWidth: 1.5,
        borderColor: isDark ? '#111a22' : '#ffffff',
      },
    }
    const barSeries = {
      type: 'bar' as const,
      data: numericSeries,
      barMaxWidth: 38,
      itemStyle: {
        color: barColor,
        borderRadius: [8, 8, 0, 0],
      },
      emphasis: {
        itemStyle: { color: palette[1] },
      },
    }

    option = {
      color: palette,
      animationDuration: 620,
      animationDurationUpdate: 350,
      animationEasing: 'cubicOut',
      textStyle: { fontFamily: theme.typography.fontFamily },
      title: baseTitle,
      tooltip: {
        ...baseTooltip,
        trigger: 'axis',
        axisPointer: {
          type: seriesType === 'bar' ? 'shadow' : 'line',
          lineStyle: { color: alpha(palette[0], 0.5), width: 1 },
        },
      },
      grid: baseGrid,
      xAxis: categoryXAxis,
      yAxis: {
        ...valueYAxis,
        name: config.yField,
        nameTextStyle: { color: axisLabelColor, fontSize: 11 },
      },
      series: [seriesType === 'bar' ? barSeries : lineSeries],
    }
  }

  return <ReactECharts option={option} style={{ height }} notMerge lazyUpdate />
}
