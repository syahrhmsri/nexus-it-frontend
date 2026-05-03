<!-- frontend/pages/assets/[id].vue -->
<template>
  <!-- Loading State -->
  <div v-if="assetStore.isLoading" class="flex flex-col items-center justify-center py-20">
    <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
    <p class="text-gray-500">Loading asset details...</p>
  </div>

  <!-- Error State -->
  <div v-else-if="!asset" class="text-center py-20">
    <p class="text-gray-500 mb-4">Asset not found or has been removed.</p>
    <NuxtLink to="/assets" class="text-blue-600 hover:underline">Back to Asset List</NuxtLink>
  </div>

  <!-- Data Display -->
  <div v-else class="space-y-6">
    <!-- Header & Breadcrumbs -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <NuxtLink to="/assets" class="text-blue-600 hover:underline text-sm flex items-center gap-1">
          <span>←</span> Back to Assets
        </NuxtLink>
        <div class="flex items-center gap-4 mt-2">
          <div class="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center text-3xl shadow-sm">
            {{ getCategoryIcon(asset.category) }}
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800">{{ asset.name }}</h1>
            <p class="text-gray-500 font-mono text-sm">{{ asset.asset_code }}</p>
          </div>
        </div>
      </div>

      <!-- Header Actions (IT Staff Only) -->
      <div class="flex gap-2" v-if="authStore.isITStaff">
        <button @click="showQRModal = true" class="btn-secondary flex items-center gap-2">
          <span>📱</span> QR Code
        </button>
        <NuxtLink :to="`/assets/edit/${asset.id}`" class="btn-primary flex items-center gap-2">
          <span>✏️</span> Edit Asset
        </NuxtLink>
        <button v-if="authStore.isSuperAdmin" @click="handleDelete" class="btn-danger flex items-center gap-2">
          <span>🗑️</span> Delete
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- LEFT COLUMN: Main Info -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Asset Details Card -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="font-bold text-gray-800 text-lg">Asset Information</h2>
            <div class="flex gap-2">
              <span :class="statusClass(asset.status)" class="badge capitalize">
                {{ asset.status }}
              </span>
              <span :class="conditionBadgeClass(asset.condition)" class="badge capitalize">
                {{ asset.condition }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
            <div class="detail-item">
              <label>Brand & Model</label>
              <p>{{ asset.brand }} {{ asset.model || '' }}</p>
            </div>
            <div class="detail-item">
              <label>Serial Number</label>
              <p class="font-mono">{{ asset.serial_number || '-' }}</p>
            </div>
            <div class="detail-item">
              <label>Location</label>
              <p>{{ asset.location || '-' }}</p>
            </div>
            <div class="detail-item">
              <label>IP Address</label>
              <p class="font-mono text-blue-600">{{ asset.network_ip || 'Not connected' }}</p>
            </div>
            <div class="detail-item">
              <label>Purchase Date</label>
              <p>{{ formatDate(asset.purchase_date) }}</p>
            </div>
            <div class="detail-item">
              <label>Warranty Until</label>
              <p>{{ formatDate(asset.warranty_date) }}</p>
            </div>
            <div class="detail-item">
              <label>Purchase Value</label>
              <p class="font-semibold">{{ formatCurrency(asset.value) }}</p>
            </div>
            <div class="detail-item">
              <label>Current Holder (Assignee)</label>
              <div class="flex items-center gap-2 mt-1">
                <div class="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-[10px] text-blue-600 font-bold">
                  {{ asset.assignee?.name?.charAt(0) || '?' }}
                </div>
                <p>{{ asset.assignee?.name || 'Unassigned' }}</p>
              </div>
            </div>
          </div>

          <!-- Notes Section -->
          <div v-if="asset.notes" class="mt-8 pt-6 border-t border-gray-100">
            <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Notes / Remarks</label>
            <p class="text-gray-700 mt-2 text-sm leading-relaxed">{{ asset.notes }}</p>
          </div>
        </div>

        <!-- Maintenance History Card -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="font-bold text-gray-800 text-lg">Maintenance History</h2>
            <button v-if="authStore.isITStaff" @click="showMaintenanceModal = true" 
                    class="text-sm text-blue-600 font-semibold hover:underline">
              + New Schedule
            </button>
          </div>

          <div v-if="!asset.maintenances?.length" class="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <span class="text-3xl grayscale mb-2 block">🛠️</span>
            <p class="text-gray-500 text-sm">No maintenance recorded for this asset.</p>
          </div>

          <div v-else class="space-y-4">
            <div v-for="maint in asset.maintenances" :key="maint.id" 
                 class="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-white hover:shadow-md transition">
              <div class="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-xl">
                {{ getMaintenanceIcon(maint.type) }}
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <p class="font-bold text-gray-800 capitalize">{{ maint.type }}</p>
                  <span :class="maintenanceStatusClass(maint.status)" class="text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    {{ maint.status }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Scheduled: {{ formatDate(maint.scheduled_date) }}
                  <span v-if="maint.completed_date" class="text-green-600 font-medium">
                    • Done: {{ formatDate(maint.completed_date) }}
                  </span>
                </p>
              </div>
              <button v-if="maint.status === 'scheduled' && authStore.isITStaff"
                      @click="handleCompleteMaintenance(maint.id)"
                      class="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-lg hover:bg-green-100">
                Complete
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: Sidebar -->
      <div class="space-y-6">
        <!-- Asset Photo Gallery -->
        <div class="card p-6 overflow-hidden">
          <h2 class="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>📷</span> Visual Documentation
          </h2>
          <div class="relative group cursor-zoom-in overflow-hidden rounded-2xl bg-gray-50 border border-gray-100 shadow-inner">
            <img v-if="asset.photo"
              :src="`${apiBase}/uploads/assets/${asset.photo}`"
              :alt="asset.name"
              class="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
              @click="openImageModal = true"
            />
            <div v-else class="w-full h-52 flex flex-col items-center justify-center text-gray-400">
              <span class="text-4xl mb-2">📷</span>
              <p class="text-xs font-medium uppercase tracking-widest">No photo uploaded</p>
            </div>
            
            <div v-if="asset.photo" class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button @click="openImageModal = true" class="px-4 py-2 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-full text-xs font-bold uppercase tracking-widest">
                🔍 View Full Image
              </button>
            </div>
          </div>
          <p class="text-[10px] text-gray-400 mt-4 text-center italic">
            Visual record of physical condition as of registration.
          </p>
        </div>

        <!-- Full Image Modal -->
        <div v-if="openImageModal" class="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4" @click="openImageModal = false">
          <button class="absolute top-8 right-8 text-white text-4xl hover:rotate-90 transition-transform">&times;</button>
          <img 
            :src="`${apiBase}/uploads/assets/${asset.photo}`" 
            class="max-w-full max-h-full rounded-2xl shadow-2xl border border-white/10"
            @click.stop
          />
        </div>

        <!-- Maintenance Status Summary -->
        <div class="card p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
          <h2 class="font-bold mb-4 opacity-80">Maintenance Summary</h2>
          <div class="space-y-4">
            <div class="flex justify-between items-end border-b border-white/10 pb-3">
              <span class="text-xs opacity-60 uppercase">Last Maintenance</span>
              <span class="font-semibold">{{ formatDate(asset.last_maintenance) || 'Never' }}</span>
            </div>
            <div class="flex justify-between items-end border-b border-white/10 pb-3">
              <span class="text-xs opacity-60 uppercase">Next Schedule</span>
              <span class="font-semibold text-blue-400">{{ formatDate(asset.next_maintenance) || 'TBD' }}</span>
            </div>
            <div class="flex justify-between items-end">
              <span class="text-xs opacity-60 uppercase">Interval</span>
              <span class="font-semibold">{{ asset.maintenance_interval_days || 90 }} Days</span>
            </div>
          </div>
        </div>

        <!-- QR Code Card -->
        <div class="card p-6 flex flex-col items-center text-center">
          <h2 class="font-bold text-gray-800 mb-4 self-start flex items-center gap-2">
            <span>📱</span> Asset QR Code
          </h2>
          <div class="bg-gray-50 rounded-2xl p-4 border border-gray-100 mb-3 w-full flex items-center justify-center min-h-[160px]">
            <div v-if="loadingQR" class="animate-pulse flex flex-col items-center">
              <div class="h-10 w-10 bg-gray-200 rounded-full mb-2"></div>
              <div class="h-2 w-16 bg-gray-200 rounded"></div>
            </div>
            <img v-else-if="qrUrl" :src="qrUrl" class="w-36 h-36 mix-blend-multiply" alt="QR Code" />
            <p v-else class="text-xs text-gray-400 italic">QR Code not available</p>
          </div>
          <button 
            @click="showQRModal = true" 
            class="w-full mt-2 py-2 border-2 border-dashed border-blue-200 rounded-xl text-xs font-bold text-blue-600 hover:bg-blue-50 transition-all"
          >
            🔍 View / Download / Print
          </button>
        </div>

        <!-- Support Shortcut -->
        <div class="card p-6 border-blue-100 bg-blue-50/30">
          <h2 class="font-bold text-blue-800 mb-3 flex items-center gap-2">
            <span>🎫</span> Need Support?
          </h2>
          <p class="text-sm text-blue-600/80 mb-4 leading-relaxed">
            Having trouble with this asset? Create a support ticket and our IT team will help you.
          </p>
          <NuxtLink to="/helpdesk/create" class="btn-primary w-full text-center py-2.5 block shadow-blue-200">
            Create Support Ticket
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <AssetsQRCodeModal v-if="showQRModal" :asset="asset" @close="showQRModal = false" />
    
    <div v-if="showMaintenanceModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Schedule Maintenance</h2>
        <p class="text-gray-500 text-sm mb-6">Create a new maintenance task for this device.</p>

        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase mb-1">Maintenance Type</label>
            <select v-model="maintenanceForm.type" class="form-input">
              <option value="preventive">Preventive (Routine Check)</option>
              <option value="corrective">Corrective (Fixing Issues)</option>
              <option value="upgrade">Hardware Upgrade</option>
              <option value="inspection">Security Inspection</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase mb-1">Execution Date</label>
            <input v-model="maintenanceForm.scheduled_date" type="date" class="form-input" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase mb-1">Notes / Instructions</label>
            <textarea v-model="maintenanceForm.notes" rows="3" class="form-input resize-none" placeholder="What needs to be done?"></textarea>
          </div>
        </div>

        <div class="flex gap-3 mt-8">
          <button @click="showMaintenanceModal = false" class="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">Cancel</button>
          <button @click="handleScheduleMaintenance" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200">Schedule</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const assetStore = useAssetStore()
const authStore = useAuthStore()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase

// State
const showQRModal = ref(false)
const showMaintenanceModal = ref(false)
const openImageModal = ref(false)
const qrUrl = ref(null)
const loadingQR = ref(false)

const maintenanceForm = reactive({
  type: 'preventive',
  scheduled_date: new Date().toISOString().split('T')[0],
  notes: ''
})

// Data binding
const asset = computed(() => assetStore.currentAsset)

// Methods
const handleCompleteMaintenance = async (maintenanceId) => {
  if (!confirm('Mark this maintenance as completed?')) return
  const success = await assetStore.completeMaintenance(maintenanceId)
  if (success) await assetStore.fetchAssetById(route.params.id)
}

const handleDelete = async () => {
  if (!confirm('Are you sure you want to PERMANENTLY delete this asset? This action cannot be undone.')) return
  
  const success = await assetStore.deleteAsset(asset.value.id)
  if (success) {
    alert('Asset deleted successfully.')
    navigateTo('/assets')
  } else {
    alert('Failed to delete asset.')
  }
}

const handleScheduleMaintenance = async () => {
  const { post } = useApi()
  const response = await post('/api/assets/maintenance', {
    asset_id: asset.value.id,
    ...maintenanceForm
  })

  if (response.success) {
    showMaintenanceModal.value = false
    await assetStore.fetchAssetById(route.params.id)
    // Reset form
    maintenanceForm.type = 'preventive'
    maintenanceForm.notes = ''
  }
}

const fetchQRCode = async () => {
  loadingQR.value = true
  try {
    const { get } = useApi()
    const response = await get(`/api/assets/${route.params.id}/qr`)
    if (response.success) {
      qrUrl.value = response.data.qr_url
    }
  } catch (err) {
    console.error('QR Load Error:', err)
  } finally {
    loadingQR.value = false
  }
}

// UI Helpers
const getCategoryIcon = (category) => {
  const icons = {
    laptop: '💻', desktop: '🖥️', server: '🖧', printer: '🖨️',
    network_device: '🌐', monitor: '🖥', phone: '📱', 
    peripheral: '⌨️', other: '📦'
  }
  return icons[category] || '📦'
}

const getMaintenanceIcon = (type) => {
  const icons = { preventive: '🔧', corrective: '🛠️', upgrade: '⬆️', inspection: '🔍' }
  return icons[type] || '🔧'
}

const statusClass = (status) => {
  const classes = {
    active: 'bg-green-100 text-green-700 border-green-200',
    maintenance: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    retired: 'bg-gray-100 text-gray-700 border-gray-200',
    lost: 'bg-red-100 text-red-700 border-red-200'
  }
  return classes[status] || 'bg-gray-100 text-gray-500'
}

const conditionBadgeClass = (condition) => {
  const classes = {
    new: 'bg-blue-100 text-blue-700 border-blue-200',
    good: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    fair: 'bg-amber-100 text-amber-700 border-amber-200',
    poor: 'bg-orange-100 text-orange-700 border-orange-200',
    damaged: 'bg-rose-100 text-rose-700 border-rose-200'
  }
  return classes[condition] || 'bg-gray-100 text-gray-500'
}

const maintenanceStatusClass = (status) => {
  const classes = {
    scheduled: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

// Formatters
const formatDate = (date) => {
  if (!date) return null
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  })
}

const formatCurrency = (value) => {
  if (!value) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(value)
}

// Initial Load
onMounted(async () => {
  await assetStore.fetchAssetById(route.params.id)
  fetchQRCode()
})
</script>

<style scoped>
.card { @apply bg-white rounded-2xl border border-gray-100 shadow-sm transition-all; }
.detail-item label { @apply block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1; }
.detail-item p { @apply text-gray-800 font-medium; }
.badge { @apply px-3 py-1 rounded-full text-[11px] font-bold border; }
.form-input { @apply w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm; }
.btn-primary { @apply px-5 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-100; }
.btn-secondary { @apply px-5 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-50 transition; }
.btn-danger { @apply px-5 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl font-bold text-sm hover:bg-rose-100 transition; }
</style>