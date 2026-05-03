<template>
  <div class="p-6">
    <!-- Header -->
    <div class="mb-8">
      <NuxtLink to="/assets" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1">
        ← Back to Assets
      </NuxtLink>
      <h1 class="text-3xl font-bold text-gray-900 mt-3 flex items-center gap-2">
        🔧 <span>Maintenance Schedule</span>
      </h1>
      <p class="text-gray-500 mt-1">Pantau jadwal perawatan rutin perangkat IT ITS</p>
    </div>

    <!-- Filter Tabs -->
    <div class="flex flex-wrap gap-2 mb-8 bg-gray-50 p-1.5 rounded-2xl w-fit border">
      <button v-for="tab in tabs" :key="tab.value"
        @click="changeTab(tab.value)"
        :class="activeTab === tab.value
          ? 'bg-white text-blue-600 shadow-sm border-gray-200'
          : 'text-gray-500 hover:text-gray-700 border-transparent'"
        class="px-5 py-2 rounded-xl text-sm font-bold transition border">
        {{ tab.label }}
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="assetStore.isLoading" class="flex flex-col items-center justify-center py-20">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      <p class="text-gray-400 mt-4">Loading maintenance data...</p>
    </div>

    <!-- List Section -->
    <div v-else class="space-y-4">
      <!-- Empty State -->
      <div v-if="!assetStore.maintenances || !assetStore.maintenances.length"
        class="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-100">
        <span class="text-5xl opacity-20">🔧</span>
        <p class="text-gray-500 mt-4 font-medium">Tidak ada jadwal maintenance untuk kategori ini.</p>
      </div>

      <!-- Maintenance Cards -->
      <div v-for="maint in assetStore.maintenances" :key="maint.id"
        class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div class="flex items-start gap-5">
            <div class="text-4xl p-3 bg-gray-50 rounded-2xl">
              {{ getMaintenanceIcon(maint.type) }}
            </div>
            <div>
              <!-- Perhatikan maint.assets (sesuaikan dengan hasil join Supabase) -->
              <h3 class="font-bold text-gray-900 text-lg">
                {{ maint.assets?.name || 'Aset Tidak Diketahui' }}
              </h3>
              <div class="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                <span class="font-mono">{{ maint.assets?.asset_code }}</span>
                <span>📍 {{ maint.assets?.location || 'Tanpa Lokasi' }}</span>
              </div>
              
              <div class="mt-4 space-y-1">
                <p class="text-sm text-gray-700">
                  <span class="font-medium text-gray-400">Tipe:</span> 
                  <span class="capitalize ml-1">{{ maint.type }}</span>
                </p>
                <p class="text-sm text-gray-700">
                  <span class="font-medium text-gray-400">Jadwal:</span> 
                  <span class="ml-1">{{ formatDate(maint.scheduled_date) }}</span>
                </p>
              </div>

              <div v-if="maint.notes" class="mt-3 p-3 bg-blue-50 rounded-xl text-xs text-blue-700 italic border border-blue-100">
                "{{ maint.notes }}"
              </div>
            </div>
          </div>

          <div class="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
            <span :class="maintenanceStatusClass(maint.status)"
              class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {{ maint.status }}
            </span>

            <div class="flex gap-4">
              <NuxtLink :to="`/assets/${maint.asset_id}`"
                class="text-sm text-gray-400 hover:text-blue-600 font-medium flex items-center gap-1">
                View Asset →
              </NuxtLink>
              <button
                v-if="maint.status === 'scheduled' && authStore.isITStaff"
                @click="handleComplete(maint.id)"
                class="text-sm text-green-600 hover:text-green-700 font-bold">
                ✅ Selesai
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const assetStore = useAssetStore()
const authStore = useAuthStore()
const activeTab = ref('')

const tabs = [
  { label: 'Semua', value: '' },
  { label: 'Terjadwal', value: 'scheduled' },
  { label: 'Dalam Proses', value: 'in_progress' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Selesai', value: 'completed' }
]

const changeTab = (value) => {
  activeTab.value = value
  assetStore.fetchMaintenances(value)
}

const handleComplete = async (id) => {
  if (!confirm('Tandai maintenance ini sudah selesai?')) return
  const success = await assetStore.completeMaintenance(id, {
    completed_date: new Date().toISOString().split('T')[0]
  })
  if (success) {
    await assetStore.fetchMaintenances(activeTab.value)
  }
}

const getMaintenanceIcon = (type) => {
  const icons = {
    preventive: '🔧',
    corrective: '🛠️',
    upgrade: '⬆️',
    inspection: '🔍'
  }
  return icons[type] || '⚙️'
}

const maintenanceStatusClass = (status) => ({
  'bg-blue-100 text-blue-700': status === 'scheduled',
  'bg-yellow-100 text-yellow-700': status === 'in_progress',
  'bg-green-100 text-green-700': status === 'completed',
  'bg-red-100 text-red-700': status === 'overdue',
  'bg-gray-100 text-gray-500': status === 'cancelled'
})

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}

onMounted(async () => {
  await assetStore.fetchMaintenances()
})
</script>