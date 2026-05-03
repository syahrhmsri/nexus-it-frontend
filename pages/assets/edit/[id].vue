<!-- frontend/pages/assets/edit/[id].vue -->
<template>
  <div class="max-w-4xl mx-auto pb-20">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <NuxtLink :to="`/assets/${route.params.id}`" class="text-blue-600 hover:underline text-sm flex items-center gap-1">
          <span>←</span> Back to Detail
        </NuxtLink>
        <h1 class="text-3xl font-extrabold text-gray-800 mt-2">✏️ Edit Asset</h1>
        <p class="text-gray-500 text-sm">Update information for asset {{ form.asset_code }}</p>
      </div>
    </div>

    <!-- Main Form -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
      <p class="text-gray-500">Fetching asset data...</p>
    </div>

    <div v-else class="bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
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
              <input v-model="form.name" type="text" class="form-input" :class="{ 'border-red-500': errors.name }" />
              <p v-if="errors.name" class="error-text">{{ errors.name }}</p>
            </div>

            <div>
              <label class="form-label">Category <span class="text-red-500">*</span></label>
              <select v-model="form.category" class="form-input" :class="{ 'border-red-500': errors.category }">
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
              <label class="form-label">Condition</label>
              <select v-model="form.condition" class="form-input">
                <option value="new">🆕 Brand New</option>
                <option value="good">✅ Good Condition</option>
                <option value="fair">🟡 Fair / Used</option>
                <option value="poor">🟠 Poor</option>
                <option value="damaged">❌ Damaged</option>
              </select>
            </div>

            <div>
              <label class="form-label">Status</label>
              <select v-model="form.status" class="form-input">
                <option value="active">🟢 Active</option>
                <option value="maintenance">🟡 Maintenance</option>
                <option value="retired">🔴 Retired</option>
                <option value="lost">🛑 Lost / Stolen</option>
              </select>
            </div>

            <div>
              <label class="form-label">Brand</label>
              <input v-model="form.brand" type="text" class="form-input" />
            </div>

            <div>
              <label class="form-label">Serial Number (S/N)</label>
              <input v-model="form.serial_number" type="text" class="form-input font-mono" />
            </div>

            <div>
              <label class="form-label">Static IP</label>
              <input v-model="form.network_ip" type="text" class="form-input font-mono" />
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
              <input v-model="form.location" type="text" class="form-input" />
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
              <input v-model="form.value" type="number" class="form-input" />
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

            <div v-if="photoPreview || form.photo" class="relative inline-block">
              <img :src="photoPreview || `${config.public.apiBase}/uploads/assets/${form.photo}`" 
                   class="w-48 h-48 object-cover rounded-xl shadow-lg border-4 border-white" />
              <button type="button" @click.stop="removePhoto" 
                      class="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs shadow-lg hover:bg-red-600 transition">✕</button>
            </div>

            <div v-else class="flex flex-col items-center">
              <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">📷</div>
              <p class="text-gray-600 font-bold mt-4">Upload New Image</p>
              <p class="text-gray-400 text-xs mt-1 italic">Click to browse (Max 5MB)</p>
            </div>
          </div>
        </section>

        <!-- Submit -->
        <div class="flex flex-col md:flex-row gap-4 pt-10">
          <button type="button" @click="$router.push(`/assets/${route.params.id}`)" 
                  class="flex-1 px-6 py-4 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition">
            Cancel
          </button>
          <button type="submit" :disabled="assetStore.isLoading" 
                  class="flex-[2] bg-blue-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-50">
            {{ assetStore.isLoading ? '⏳ Updating Asset...' : '💾 Save Changes' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const assetStore = useAssetStore()
const config = useRuntimeConfig()
const { get } = useApi()

const loading = ref(true)
const users = ref([])
const successMessage = ref('')
const errorMessage = ref('')
const selectedPhoto = ref(null)
const photoPreview = ref(null)

const form = reactive({
  id: '',
  asset_code: '',
  name: '',
  category: '',
  brand: '',
  model: '',
  serial_number: '',
  condition: 'good',
  status: 'active',
  location: '',
  assigned_to: '',
  purchase_date: '',
  warranty_date: '',
  value: null,
  network_ip: '',
  notes: '',
  photo: null
})

const errors = reactive({ name: '', category: '' })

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
  form.photo = null
}

const handleSubmit = async () => {
  errors.name = !form.name ? 'Name is required' : ''
  errors.category = !form.category ? 'Category is required' : ''
  if (errors.name || errors.category) return

  successMessage.value = ''
  errorMessage.value = ''

  const formData = new FormData()
  Object.entries(form).forEach(([key, val]) => {
    if (val !== null && val !== undefined) formData.append(key, val)
  })
  
  if (selectedPhoto.value) {
    formData.append('photo', selectedPhoto.value)
  }

  const result = await assetStore.updateAsset(route.params.id, formData)

  if (result.success) {
    successMessage.value = 'Asset updated successfully!'
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => navigateTo(`/assets/${route.params.id}`), 1500)
  } else {
    errorMessage.value = result.message || 'Error occurred during update'
  }
}

onMounted(async () => {
  try {
    // Load Users
    const userRes = await get('/api/auth/users')
    if (userRes.success) users.value = userRes.data.users

    // Load Asset Data
    await assetStore.fetchAssetById(route.params.id)
    if (assetStore.currentAsset) {
      Object.assign(form, assetStore.currentAsset)
      
      // Format dates for input[type="date"]
      if (form.purchase_date) form.purchase_date = new Date(form.purchase_date).toISOString().split('T')[0]
      if (form.warranty_date) form.warranty_date = new Date(form.warranty_date).toISOString().split('T')[0]
    }
  } catch (err) {
    console.error('Edit Load Error:', err)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.form-label { @apply block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2; }
.form-input { @apply w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-sm; }
.error-text { @apply text-red-500 text-[10px] font-bold mt-1 uppercase; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.5s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
