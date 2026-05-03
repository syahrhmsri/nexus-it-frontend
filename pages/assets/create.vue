<!-- frontend/pages/assets/create.vue -->
<template>
  <div class="max-w-4xl mx-auto pb-20">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <NuxtLink to="/assets" class="text-blue-600 hover:underline text-sm flex items-center gap-1">
          <span>←</span> Back to Asset List
        </NuxtLink>
        <h1 class="text-3xl font-extrabold text-gray-800 mt-2">📦 Register New Asset</h1>
        <p class="text-gray-500 text-sm">Add a new IT asset to the NEXUS database.</p>
      </div>
    </div>

    <!-- Main Form -->
    <div class="bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
      <!-- Status Messages -->
      <Transition name="fade">
        <div v-if="successMessage" class="bg-emerald-50 border-b border-emerald-100 text-emerald-700 px-6 py-4 flex items-center gap-3">
          <span class="text-xl">✅</span>
          <p class="font-medium">{{ successMessage }}</p>
        </div>
      </Transition>
      <Transition name="fade">
        <div v-if="errorMessage" class="bg-rose-50 border-b border-rose-100 text-rose-700 px-6 py-4 flex items-center gap-3">
          <span class="text-xl">❌</span>
          <p class="font-medium">{{ errorMessage }}</p>
        </div>
      </Transition>

      <form @submit.prevent="handleSubmit" class="p-8 space-y-10">
        <!-- Section 1: Basic Info -->
        <section>
          <div class="flex items-center gap-2 mb-6">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">1</div>
            <h3 class="font-bold text-gray-800 text-lg uppercase tracking-tight">Basic Information</h3>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="md:col-span-2">
              <label class="form-label">Asset Name <span class="text-red-500">*</span></label>
              <input v-model="form.name" type="text" placeholder="e.g., MacBook Pro 14 M3" 
                     class="form-input" :class="{ 'border-red-500': errors.name }" />
              <p v-if="errors.name" class="error-text">{{ errors.name }}</p>
            </div>

            <div>
              <label class="form-label">Category <span class="text-red-500">*</span></label>
              <select v-model="form.category" class="form-input" :class="{ 'border-red-500': errors.category }">
                <option value="">Select category</option>
                <option value="laptop">💻 Laptop</option>
                <option value="desktop">🖥️ Desktop</option>
                <option value="server">🖧 Server</option>
                <option value="printer">🖨️ Printer</option>
                <option value="network_device">🌐 Network Device</option>
                <option value="monitor">🖥 Monitor</option>
                <option value="phone">📱 Phone</option>
                <option value="peripheral">⌨️ Peripheral</option>
                <option value="other">📦 Other</option>
              </select>
              <p v-if="errors.category" class="error-text">{{ errors.category }}</p>
            </div>

            <div>
              <label class="form-label">Initial Condition</label>
              <select v-model="form.condition" class="form-input">
                <option value="new">🆕 Brand New</option>
                <option value="good">✅ Good Condition</option>
                <option value="fair">🟡 Fair / Used</option>
                <option value="poor">🟠 Poor</option>
                <option value="damaged">❌ Damaged</option>
              </select>
            </div>

            <div>
              <label class="form-label">Brand</label>
              <input v-model="form.brand" type="text" placeholder="e.g., Apple, Cisco, Dell" class="form-input" />
            </div>

            <div>
              <label class="form-label">Model / Type</label>
              <input v-model="form.model" type="text" placeholder="e.g., Latitude 5420" class="form-input" />
            </div>

            <div>
              <label class="form-label">Serial Number (S/N)</label>
              <input v-model="form.serial_number" type="text" placeholder="e.g., ABC123456789" class="form-input font-mono" />
            </div>

            <div>
              <label class="form-label">Static IP (Optional)</label>
              <input v-model="form.network_ip" type="text" placeholder="e.g., 10.10.20.50" class="form-input font-mono" />
            </div>
          </div>
        </section>

        <!-- Section 2: Deployment -->
        <section>
          <div class="flex items-center gap-2 mb-6">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">2</div>
            <h3 class="font-bold text-gray-800 text-lg uppercase tracking-tight">Location & Assignment</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="form-label">Current Location</label>
              <input v-model="form.location" type="text" placeholder="e.g., Head Office - Fl 2" class="form-input" />
            </div>
            <div>
              <label class="form-label">Assign To User</label>
              <select v-model="form.assigned_to" class="form-input">
                <option value="">-- Unassigned (In Storage) --</option>
                <option v-for="user in users" :key="user.id" :value="user.id">
                  👤 {{ user.name }} ({{ user.department }})
                </option>
              </select>
            </div>
          </div>
        </section>

        <!-- Section 3: Value -->
        <section>
          <div class="flex items-center gap-2 mb-6">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">3</div>
            <h3 class="font-bold text-gray-800 text-lg uppercase tracking-tight">Value & Maintenance</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label class="form-label">Purchase Date</label>
              <input v-model="form.purchase_date" type="date" class="form-input" />
            </div>
            <div>
              <label class="form-label">Warranty Expiry</label>
              <input v-model="form.warranty_date" type="date" class="form-input" />
            </div>
            <div>
              <label class="form-label">Asset Value (IDR)</label>
              <input v-model="form.value" type="number" placeholder="15000000" class="form-input" />
            </div>
            <div class="md:col-span-1">
              <label class="form-label">Maint. Interval (Days)</label>
              <input v-model="form.maintenance_interval_days" type="number" class="form-input" />
            </div>
            <div class="md:col-span-2">
              <label class="form-label">Remarks / Notes</label>
              <textarea v-model="form.notes" rows="1" class="form-input resize-none" placeholder="Technical specs or specific details..."></textarea>
            </div>
          </div>
        </section>

        <!-- Section 4: Media -->
        <section>
          <div class="flex items-center gap-2 mb-6">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">4</div>
            <h3 class="font-bold text-gray-800 text-lg uppercase tracking-tight">Asset Media</h3>
          </div>
          
          <div @click="$refs.photoInput.click()" 
               class="relative group border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-300">
            <input ref="photoInput" type="file" accept="image/*" @change="handlePhotoChange" class="hidden" />

            <div v-if="photoPreview" class="relative inline-block">
              <img :src="photoPreview" class="w-48 h-48 object-cover rounded-xl shadow-lg border-4 border-white" />
              <button type="button" @click.stop="removePhoto" 
                      class="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs shadow-lg hover:bg-red-600 transition">✕</button>
            </div>

            <div v-else class="flex flex-col items-center">
              <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 group-hover:scale-110 transition-transform">
                📷
              </div>
              <p class="text-gray-600 font-bold mt-4">Upload Asset Image</p>
              <p class="text-gray-400 text-xs mt-1 italic">Click to browse (JPG/PNG, Max 5MB)</p>
            </div>
          </div>
        </section>

        <!-- Submit -->
        <div class="flex flex-col md:flex-row gap-4 pt-10">
          <button type="button" @click="$router.push('/assets')" 
                  class="flex-1 px-6 py-4 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition">
            Cancel
          </button>
          <button type="submit" :disabled="assetStore.isLoading" 
                  class="flex-[2] bg-blue-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-50">
            {{ assetStore.isLoading ? '⏳ Registering Asset...' : '🚀 Complete Registration' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
const assetStore = useAssetStore()
const { get } = useApi()
const users = ref([])
const successMessage = ref('')
const errorMessage = ref('')
const selectedPhoto = ref(null)
const photoPreview = ref(null)

const form = reactive({
  name: '',
  category: '',
  brand: '',
  model: '',
  serial_number: '',
  condition: 'good',
  location: '',
  assigned_to: '',
  purchase_date: new Date().toISOString().split('T')[0],
  warranty_date: '',
  value: null,
  network_ip: '',
  notes: '',
  maintenance_interval_days: 90
})

const errors = reactive({ name: '', category: '' })

// Auto-suggest interval
const defaultIntervalMap = {
  laptop: 90, desktop: 90, server: 30, printer: 60,
  network_device: 180, monitor: 365, phone: 180, peripheral: 365
}

watch(() => form.category, (val) => {
  if (val) form.maintenance_interval_days = defaultIntervalMap[val] || 90
})

const handlePhotoChange = (event) => {
  const file = event.target.files[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) return alert('Photo must be under 5MB')
  selectedPhoto.value = file
  photoPreview.value = URL.createObjectURL(file)
}

const removePhoto = () => {
  selectedPhoto.value = null
  photoPreview.value = null
}

const handleSubmit = async () => {
  // Simple validation
  errors.name = !form.name ? 'Name is required' : ''
  errors.category = !form.category ? 'Category is required' : ''
  if (errors.name || errors.category) return

  successMessage.value = ''
  errorMessage.value = ''

  // Create FormData for file upload
  const formData = new FormData()
  Object.entries(form).forEach(([key, val]) => {
    if (val !== '' && val !== null) formData.append(key, val)
  })
  
  if (selectedPhoto.value) {
    formData.append('photo', selectedPhoto.value)
  }

  const result = await assetStore.createAsset(formData)

  if (result.success) {
    successMessage.value = `Asset ${result.asset.asset_code} registered successfully!`
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => navigateTo(`/assets/${result.asset.id}`), 2000)
  } else {
    errorMessage.value = result.message || 'Error occurred during registration'
  }
}

onMounted(async () => {
  const res = await get('/api/auth/users')
  if (res.success) users.value = res.data.users
})
</script>

<style scoped>
.form-label { @apply block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2; }
.form-input { @apply w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-sm; }
.error-text { @apply text-red-500 text-[10px] font-bold mt-1 uppercase; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.5s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>