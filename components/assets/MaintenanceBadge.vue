<template>
  <div class="flex items-center gap-2">
    <!-- Badge Status dengan Warna Dinamis -->
    <span :class="badgeClass" class="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
      🔧 {{ maintenanceStatus.label }}
    </span>
    
    <!-- Tampilan Tanggal Format Indonesia -->
    <span v-if="nextDate" class="text-xs text-gray-400 font-medium">
      {{ formatDate(nextDate) }}
    </span>
  </div>
</template>

<script setup>
const props = defineProps({
  nextDate: String, // Tanggal pemeliharaan berikutnya dari database
  status: String    // Status manual dari backend (opsional)
})

// Logika untuk menentukan status berdasarkan selisih hari
const maintenanceStatus = computed(() => {
  if (!props.nextDate) return { label: 'No Schedule', color: 'unknown' }

  const now = new Date()
  const next = new Date(props.nextDate)
  const diffTime = next - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  // Jika backend mengirim status spesifik, gunakan itu. Jika tidak, hitung otomatis.
  if (props.status === 'overdue' || diffDays < 0) return { label: 'Overdue', color: 'critical' }
  if (diffDays <= 7) return { label: 'Urgent', color: 'critical' }
  if (diffDays <= 30) return { label: 'Due Soon', color: 'warning' }
  
  return { label: 'Scheduled', color: 'ok' }
})

const badgeClass = computed(() => ({
  'bg-green-100 text-green-700 border border-green-200': maintenanceStatus.value.color === 'ok',
  'bg-yellow-100 text-yellow-700 border border-yellow-200': maintenanceStatus.value.color === 'warning',
  'bg-red-100 text-red-700 border border-red-200': maintenanceStatus.value.color === 'critical',
  'bg-gray-100 text-gray-500 border border-gray-200': maintenanceStatus.value.color === 'unknown'
}))

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric', 
    month: 'short', 
    year: 'numeric'
  })
}
</script>