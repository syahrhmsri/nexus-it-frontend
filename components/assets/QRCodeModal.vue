<!-- frontend/components/assets/QRCodeModal.vue -->
<template>
  <div class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl transform transition-all">
      <!-- Header -->
      <div class="mb-6">
        <h2 class="text-2xl font-bold text-gray-900">QR Code Asset</h2>
        <p class="text-gray-500 text-sm mt-1">{{ asset.asset_code }}</p>
      </div>

      <!-- QR Code Image Container -->
      <div class="bg-gray-50 rounded-2xl p-6 mb-6 flex items-center justify-center min-h-[220px] border border-gray-100">
        <div v-if="loading" class="flex flex-col items-center">
          <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          <p class="text-xs text-gray-400 mt-2">Generating...</p>
        </div>
        
        <img
          v-else-if="qrUrl"
          :src="qrUrl"
          :alt="`QR Code ${asset.asset_code}`"
          class="w-48 h-48 object-contain mix-blend-multiply"
        />
        
        <div v-else class="text-red-500 text-sm">
          ⚠️ Gagal memuat QR Code
        </div>
      </div>

      <!-- Info Ringkas -->
      <div class="text-left bg-blue-50/50 rounded-xl p-4 mb-8 border border-blue-100">
        <p class="text-xs text-blue-600 font-bold uppercase mb-1">Asset Info</p>
        <p class="text-gray-900 font-semibold truncate">{{ asset.name }}</p>
        <p class="text-gray-500 text-xs mt-1">📍 {{ asset.location || 'Location Not Set' }}</p>
      </div>

      <!-- Actions -->
      <div class="grid grid-cols-2 gap-3 mb-4">
        <button @click="downloadQR" :disabled="!qrUrl"
          class="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition font-bold text-sm disabled:opacity-50">
          📥 Download
        </button>
        <button @click="printQR" :disabled="!qrUrl"
          class="flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition font-bold text-sm disabled:opacity-50">
          🖨️ Print
        </button>
      </div>
      
      <button @click="$emit('close')"
        class="w-full text-gray-400 hover:text-gray-600 text-sm font-medium transition">
        Tutup
      </button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  asset: { type: Object, required: true }
})

const emit = defineEmits(['close'])
const config = useRuntimeConfig()
const qrUrl = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const { get } = useApi()
    // Mengambil URL QR Code dari backend Express
    const response = await get(`/api/assets/${props.asset.id}/qr`)
    
    if (response.success) {
      qrUrl.value = response.data.qr_url
    }
  } catch (err) {
    console.error('QR Load Error:', err)
  } finally {
    loading.value = false
  }
})

const downloadQR = () => {
  if (!qrUrl.value) return
  const link = document.createElement('a')
  link.href = qrUrl.value
  link.setAttribute('download', `QR_${props.asset.asset_code}.png`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const printQR = () => {
  if (!qrUrl.value) return
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <html>
      <head><title>Print QR - ${props.asset.asset_code}</title></head>
      <body style="text-align: center; font-family: sans-serif; padding: 40px;">
        <div style="border: 2px solid #eee; padding: 20px; display: inline-block; border-radius: 20px;">
          <h1 style="margin: 0; font-size: 24px;">NEXUS IT ASSET</h1>
          <p style="color: #666; margin-bottom: 20px;">${props.asset.asset_code}</p>
          <img src="${qrUrl.value}" style="width: 250px; height: 250px;" />
          <h2 style="margin-top: 20px;">${props.asset.name}</h2>
          <p style="color: #888;">Location: ${props.asset.location || '-'}</p>
        </div>
        <script>
          window.onload = function() { 
            window.print(); 
            setTimeout(() => { window.close(); }, 500);
          }
        </` + `script>
      </body>
    </html>
  `)
  printWindow.document.close()
}
</script>

