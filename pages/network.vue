<template>
  <div class="p-6 max-w-7xl mx-auto">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
          <span class="bg-blue-100 p-2 rounded-xl text-2xl">🌐</span>
          NetWatch Monitor
        </h1>
        <p class="text-gray-500 mt-1">Real-time IT Infrastructure & Network Monitoring</p>
      </div>
      <div class="flex gap-2">
        <button @click="fetchDevices" 
                class="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition flex items-center gap-2">
          <span :class="{'animate-spin': loading}">🔄</span> Refresh Data
        </button>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <p class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Total Devices</p>
        <h3 class="text-3xl font-black text-gray-900">{{ devices.length }}</h3>
      </div>
      <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <p class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Active Scan</p>
        <h3 class="text-3xl font-black text-green-600">Running</h3>
      </div>
      <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <p class="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Avg Latency</p>
        <h3 class="text-3xl font-black text-blue-600">{{ avgLatency }}ms</h3>
      </div>
    </div>

    <!-- Device Table -->
    <div class="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-100">
              <th class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Device Info</th>
              <th class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">IP Address</th>
              <th class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Status</th>
              <th class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Latency</th>
              <th class="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Last Seen</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="device in devices" :key="device.ip" class="hover:bg-gray-50/50 transition">
              <td class="px-6 py-5">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-xl">
                    🖥️
                  </div>
                  <div>
                    <p class="font-bold text-gray-900 text-sm">{{ device.hostname }}</p>
                    <p class="text-[10px] text-gray-400 uppercase font-medium tracking-tighter">Workstation / Server</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-5">
                <code class="bg-gray-100 px-2 py-1 rounded-lg text-xs font-bold text-gray-600">{{ device.ip }}</code>
              </td>
              <td class="px-6 py-5">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                  <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  {{ device.status }}
                </span>
              </td>
              <td class="px-6 py-5">
                <p class="text-sm font-bold" :class="getLatencyClass(device.latency)">
                  {{ device.latency ? device.latency + 'ms' : 'N/A' }}
                </p>
              </td>
              <td class="px-6 py-5 text-xs text-gray-500">
                {{ device.last_seen || 'Just now' }}
              </td>
            </tr>
            <tr v-if="devices.length === 0 && !loading">
              <td colspan="5" class="px-6 py-20 text-center text-gray-400 italic">
                No devices detected. Make sure the NetWatch service is running.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig()
const devices = ref([])
const loading = ref(false)

const fetchDevices = async () => {
  loading.value = true
  try {
    const response = await fetch(`${config.public.netwatchBase}/api/devices`)
    const result = await response.json()
    if (result.success) {
      devices.value = result.data
    }
  } catch (error) {
    console.error('Failed to fetch devices:', error)
  } finally {
    loading.value = false
  }
}

const avgLatency = computed(() => {
  if (devices.value.length === 0) return 0
  const latencies = devices.value.map(d => d.latency).filter(l => l !== null)
  if (latencies.length === 0) return 0
  const sum = latencies.reduce((a, b) => a + b, 0)
  return Math.round(sum / latencies.length)
})

const getLatencyClass = (lat) => {
  if (!lat) return 'text-gray-400'
  if (lat < 50) return 'text-green-600'
  if (lat < 150) return 'text-yellow-600'
  return 'text-red-600'
}

onMounted(() => {
  fetchDevices()
  // Auto refresh every 30 seconds
  const interval = setInterval(fetchDevices, 30000)
  onUnmounted(() => clearInterval(interval))
})
</script>
