<!-- frontend/pages/assets/licenses.vue -->
<template>
  <div class="space-y-6 pb-20">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <NuxtLink to="/assets" class="text-blue-600 hover:underline text-sm flex items-center gap-1">
          <span>←</span> Back to Assets
        </NuxtLink>
        <h1 class="text-2xl font-bold text-gray-800 mt-2">📋 Software License Inventory</h1>
        <p class="text-gray-500 text-sm">Manage and monitor your organization's digital assets.</p>
      </div>
      <button v-if="authStore.isITStaff" @click="showAddModal = true" 
              class="btn-primary flex items-center gap-2">
        <span>+</span> Add New License
      </button>
    </div>

    <!-- Stats Dashboard -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card p-5 border-l-4 border-l-emerald-500">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Licenses</p>
        <div class="flex items-end gap-2 mt-1">
          <p class="text-3xl font-black text-emerald-600">{{ activeLicenses.length }}</p>
          <p class="text-gray-400 text-xs mb-1.5">Valid Subscriptions</p>
        </div>
      </div>
      <div class="card p-5 border-l-4 border-l-amber-500">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">Expiring Soon</p>
        <div class="flex items-end gap-2 mt-1">
          <p class="text-3xl font-black text-amber-600">{{ expiringSoonLicenses.length }}</p>
          <p class="text-gray-400 text-xs mb-1.5">Within 30 Days</p>
        </div>
      </div>
      <div class="card p-5 border-l-4 border-l-rose-500">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">Expired</p>
        <div class="flex items-end gap-2 mt-1">
          <p class="text-3xl font-black text-rose-600">{{ expiredLicenses.length }}</p>
          <p class="text-gray-400 text-xs mb-1.5">Require Action</p>
        </div>
      </div>
    </div>

    <!-- Urgent Alert: Expiring Soon -->
    <div v-if="expiringSoonLicenses.length" class="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm">
      <div class="flex items-center gap-3 mb-4">
        <span class="text-xl">⚠️</span>
        <h3 class="font-bold text-amber-900 uppercase text-xs tracking-widest">Urgent Maintenance Required</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="license in expiringSoonLicenses" :key="license.id"
             class="bg-white rounded-xl p-4 border border-amber-100 flex justify-between items-center shadow-sm">
          <div>
            <p class="font-bold text-gray-800 text-sm">{{ license.software_name }}</p>
            <p class="text-[10px] text-amber-600 font-medium">Expires: {{ formatDate(license.expiry_date) }}</p>
          </div>
          <NuxtLink :to="`/assets/${license.asset_id}`" v-if="license.asset_id"
                    class="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded-md font-bold hover:bg-amber-100 transition">
            View Host
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Licenses Table Card -->
    <div class="card overflow-hidden">
      <div class="p-6 border-b border-gray-100 flex items-center justify-between">
        <h2 class="font-bold text-gray-800">All Software Subscriptions</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase tracking-widest">
              <th class="px-6 py-4 text-left">Software / Device</th>
              <th class="px-6 py-4 text-left">Vendor & Key</th>
              <th class="px-6 py-4 text-center">Seats</th>
              <th class="px-6 py-4 text-left">Price (IDR)</th>
              <th class="px-6 py-4 text-left">Expiry</th>
              <th class="px-6 py-4 text-left">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="assetStore.isLoading" class="text-center py-10">
              <td colspan="6" class="py-10 text-gray-400">Loading licenses...</td>
            </tr>
            <tr v-else-if="!assetStore.licenses.length" class="text-center py-10">
              <td colspan="6" class="py-10 text-gray-400 italic">No software licenses registered yet.</td>
            </tr>
            <tr v-for="license in assetStore.licenses" :key="license.id" class="hover:bg-gray-50 transition">
              <td class="px-6 py-4">
                <p class="font-bold text-gray-900">{{ license.software_name }}</p>
                <p v-if="license.assets" class="text-[10px] text-blue-600 font-mono bg-blue-50 px-1.5 py-0.5 rounded w-fit mt-1">
                  Attached: {{ license.assets.asset_code }}
                </p>
              </td>
              <td class="px-6 py-4">
                <p class="text-gray-700 font-medium">{{ license.vendor || '-' }}</p>
                <p class="text-[10px] text-gray-400 font-mono truncate max-w-[150px]">{{ license.license_key || 'No Key Recorded' }}</p>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="bg-gray-100 px-2 py-1 rounded-md text-xs font-bold text-gray-600">{{ license.seats }}</span>
              </td>
              <td class="px-6 py-4 text-gray-600 font-medium">
                {{ formatCurrency(license.cost) }}
              </td>
              <td class="px-6 py-4">
                <p class="text-gray-800 font-medium">{{ formatDate(license.expiry_date) || 'Lifetime' }}</p>
              </td>
              <td class="px-6 py-4 text-right">
                <span :class="statusBadgeClass(license.status)" class="badge">
                  {{ license.status.replace('_', ' ') }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal: Add New License -->
    <div v-if="showAddModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <h2 class="text-xl font-bold text-gray-800 mb-1">Add Software Subscription</h2>
        <p class="text-xs text-gray-400 mb-6 uppercase tracking-wider font-bold">New License Record</p>

        <form @submit.prevent="handleAddLicense" class="space-y-4">
          <div>
            <label class="form-label">Software Name *</label>
            <input v-model="licenseForm.software_name" type="text" placeholder="e.g., Adobe Creative Cloud" class="form-input" required />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Vendor</label>
              <input v-model="licenseForm.vendor" type="text" placeholder="e.g., Adobe" class="form-input" />
            </div>
            <div>
              <label class="form-label">Total Seats</label>
              <input v-model="licenseForm.seats" type="number" min="1" class="form-input" />
            </div>
          </div>

          <div>
            <label class="form-label">License Key / Serial</label>
            <input v-model="licenseForm.license_key" type="text" placeholder="XXXX-XXXX-XXXX-XXXX" class="form-input font-mono" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Purchase Date</label>
              <input v-model="licenseForm.purchase_date" type="date" class="form-input" />
            </div>
            <div>
              <label class="form-label">Expiry Date</label>
              <input v-model="licenseForm.expiry_date" type="date" class="form-input" />
            </div>
          </div>

          <div>
            <label class="form-label">Subscription Cost (IDR)</label>
            <input v-model="licenseForm.cost" type="number" placeholder="0" class="form-input" />
          </div>

          <div class="flex gap-3 mt-8">
            <button type="button" @click="showAddModal = false" 
                    class="flex-1 px-4 py-3 border border-gray-200 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition">
              Cancel
            </button>
            <button type="submit" class="flex-[2] btn-primary py-3">
              🚀 Save Subscription
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
const assetStore = useAssetStore()
const authStore = useAuthStore()
const showAddModal = ref(false)

const licenseForm = reactive({
  software_name: '',
  vendor: '',
  license_key: '',
  seats: 1,
  purchase_date: '',
  expiry_date: '',
  cost: null
})

// Computed Categories
const activeLicenses = computed(() => assetStore.licenses.filter(l => l.status === 'active'))
const expiringSoonLicenses = computed(() => assetStore.licenses.filter(l => l.status === 'expiring_soon'))
const expiredLicenses = computed(() => assetStore.licenses.filter(l => l.status === 'expired'))

const handleAddLicense = async () => {
  if (!licenseForm.software_name) return alert('Software name is required!')

  const { post } = useApi()
  try {
    const response = await post('/api/assets/licenses', licenseForm)
    if (response.success) {
      showAddModal.value = false
      await assetStore.fetchLicenses() // Refresh list
      
      // Reset Form
      Object.assign(licenseForm, {
        software_name: '', vendor: '', license_key: '', seats: 1, purchase_date: '', expiry_date: '', cost: null
      })
    }
  } catch (err) {
    console.error('Add license failed:', err)
  }
}

const statusBadgeClass = (status) => {
  const classes = {
    active: 'bg-green-100 text-green-700 border-green-200',
    expiring_soon: 'bg-amber-100 text-amber-700 border-amber-200',
    expired: 'bg-rose-100 text-rose-700 border-rose-200'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

const formatDate = (date) => {
  if (!date) return null
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

const formatCurrency = (value) => {
  if (!value) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(value)
}

onMounted(async () => {
  await assetStore.fetchLicenses()
})
</script>

<style scoped>
.card { @apply bg-white rounded-2xl border border-gray-100 shadow-sm transition-all; }
.form-label { @apply block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2; }
.form-input { @apply w-full px-4 py-3 border border-gray-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-sm; }
.btn-primary { @apply px-5 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-100; }
.badge { @apply px-3 py-1 rounded-full text-[10px] font-bold border uppercase; }
</style>