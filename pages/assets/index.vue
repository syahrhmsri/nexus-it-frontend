<!-- frontend/pages/assets/index.vue -->
<template>
  <div class="p-6">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 flex items-center gap-2">
          📦 <span>AssetPulse</span>
        </h1>
        <p class="text-gray-500 mt-1">IT Asset Monitoring & Management Nexus IT</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <a :href="`${config.public.apiBase}/api/reports/assets/export`" target="_blank"
          class="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl transition hover:bg-gray-50 font-medium flex items-center gap-2">
          <span>📥 Export to CSV</span>
        </a>
        <NuxtLink to="/assets/create"
          class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl transition shadow-sm font-medium flex items-center gap-2">
          <span>+ Register Asset</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Quick Stats Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-sm text-gray-500 font-medium">Total Assets</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{ assetStore.stats?.total || 0 }}</p>
      </div>
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-sm text-green-600 font-medium">Active</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{ assetStore.stats?.active || 0 }}</p>
      </div>
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-sm text-yellow-600 font-medium">Maintenance</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{ assetStore.stats?.maintenance || 0 }}</p>
      </div>
      <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <p class="text-sm text-gray-400 font-medium">Retired</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{ assetStore.stats?.retired || 0 }}</p>
      </div>
    </div>

    <!-- Filters & Search Bar -->
    <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1 relative">
          <input 
            v-model="searchQuery" 
            @input="handleSearch"
            type="text" 
            placeholder="Search asset name or code..."
            class="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
          />
          <span class="absolute left-3 top-3 text-gray-400">🔍</span>
        </div>
        <select 
          v-model="selectedCategory" 
          @change="assetStore.setFilter('category', selectedCategory)"
          class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          <option value="laptop">Laptop</option>
          <option value="desktop">Desktop</option>
          <option value="server">Server</option>
          <option value="printer">Printer</option>
        </select>
        <select 
          v-model="selectedStatus" 
          @change="assetStore.setFilter('status', selectedStatus)"
          class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="maintenance">Maintenance</option>
          <option value="retired">Retired</option>
        </select>
      </div>
    </div>

    <!-- Assets List Section -->
    <div v-if="assetStore.isLoading" class="flex flex-col items-center justify-center py-20 text-gray-400">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
      <p>Loading ITS assets...</p>
    </div>

    <div v-else-if="assetStore.assets.length === 0" class="bg-white rounded-2xl p-20 border border-dashed border-gray-200 text-center">
      <p class="text-5xl mb-4">📦</p>
      <h3 class="text-lg font-semibold text-gray-800">No Assets Found</h3>
      <p class="text-gray-500">Try adjusting your filters or register a new asset.</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <div v-for="asset in assetStore.assets" :key="asset.id" 
        class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition">
        <div class="flex items-start justify-between mb-4">
          <div class="p-3 bg-blue-50 rounded-xl text-2xl">
            {{ getIcon(asset.category) }}
          </div>
          <span :class="statusBadge(asset.status)" class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {{ asset.status }}
          </span>
        </div>
        <h3 class="text-lg font-bold text-gray-900 truncate">{{ asset.name }}</h3>
        <p class="text-sm text-gray-500 mb-4 font-mono">{{ asset.asset_code }}</p>
        
        <div class="space-y-3 py-4 border-t border-gray-50 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-400">Location</span>
            <span class="text-gray-700 font-medium">{{ asset.location || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Assigned To</span>
            <span class="text-blue-600 font-medium">{{ asset.assignee?.name || 'Available' }}</span>
          </div>
        </div>

        <NuxtLink :to="`/assets/${asset.id}`" 
          class="w-full mt-4 flex items-center justify-center py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl transition font-medium text-sm">
          View Detail →
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
const assetStore = useAssetStore()
const authStore = useAuthStore()
const config = useRuntimeConfig()

const searchQuery = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')

// Debounce search
let timeout
const handleSearch = () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    assetStore.setFilter('search', searchQuery.value)
  }, 500)
}

const getIcon = (cat) => {
  const icons = { laptop: '💻', desktop: '🖥️', server: '🖧', printer: '🖨️' }
  return icons[cat] || '📦'
}

const statusBadge = (status) => {
  if (status === 'active') return 'bg-green-100 text-green-700'
  if (status === 'maintenance') return 'bg-yellow-100 text-yellow-700'
  return 'bg-gray-100 text-gray-600'
}

onMounted(async () => {
  await Promise.all([
    assetStore.fetchAssets(),
    assetStore.fetchStats()
  ])
})
</script>