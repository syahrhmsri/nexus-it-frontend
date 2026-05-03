<!-- frontend/components/common/DashboardChart.vue -->
<template>
  <div class="relative h-64">
    <div v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center 
             bg-slate-50 rounded-xl">
      <div class="flex flex-col items-center gap-2">
        <div class="w-8 h-8 border-4 border-blue-500 border-t-transparent 
                    rounded-full animate-spin"></div>
        <p class="text-sm text-slate-400">Loading chart...</p>
      </div>
    </div>

    <div v-else-if="isEmpty"
      class="absolute inset-0 flex items-center justify-center 
             bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
      <div class="text-center">
        <p class="text-3xl mb-2">📊</p>
        <p class="text-slate-400 text-sm">No data yet</p>
        <p class="text-slate-300 text-xs mt-1">
          Data will appear as tickets and assets are added
        </p>
      </div>
    </div>

    <canvas v-else ref="chartCanvas"></canvas>
  </div>
</template>

<script setup>
import {
  Chart,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

Chart.register(
  LineElement, PointElement,
  LinearScale, CategoryScale,
  Tooltip, Legend, Filler
)

const props = defineProps({
  labels:     { type: Array,   default: () => [] },
  ticketData: { type: Array,   default: () => [] },
  assetData:  { type: Array,   default: () => [] },
  isLoading:  { type: Boolean, default: false },
})

const chartCanvas = ref(null)
let chartInstance = null

const isEmpty = computed(() =>
  props.labels.length === 0 ||
  (props.ticketData.every(v => v === 0) &&
   props.assetData.every(v => v === 0))
)

const renderChart = () => {
  if (!chartCanvas.value || isEmpty.value) return
  if (chartInstance) chartInstance.destroy()

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: props.labels,
      datasets: [
        {
          label: 'New Tickets',
          data: props.ticketData,
          borderColor: '#f97316',
          backgroundColor: 'rgba(249, 115, 22, 0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#f97316',
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
        },
        {
          label: 'New Assets',
          data: props.assetData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#3b82f6',
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: {
          position: 'top',
          labels: { usePointStyle: true, padding: 20, font: { size: 12 } }
        },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          padding: 12,
          cornerRadius: 8,
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: '#94a3b8' }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(148, 163, 184, 0.1)' },
          ticks: { stepSize: 1, font: { size: 11 }, color: '#94a3b8' }
        }
      }
    }
  })
}

watch(
  () => [props.labels, props.ticketData, props.assetData],
  () => nextTick(renderChart),
  { deep: true }
)

onMounted(() => nextTick(renderChart))
onUnmounted(() => { if (chartInstance) chartInstance.destroy() })
</script>