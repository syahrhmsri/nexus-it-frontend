<template>
  <div>
    <!-- 1. Kalau sudah resolved/closed -->
    <span v-if="isDone" class="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-100 rounded-full">
      ✅ Completed
    </span>

    <!-- 2. Kalau sudah melewati deadline (Overdue) -->
    <span v-else-if="isOverdue" class="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full animate-pulse">
      ⚫ OVERDUE
    </span>

    <!-- 3. Countdown yang masih berjalan -->
    <span v-else class="text-xs font-bold px-2 py-1 rounded-full transition-colors duration-500" :class="statusClasses">
      ⏱ {{ timeLeft }}
    </span>
  </div>
</template>

<script setup>
const props = defineProps({
  deadline: { type: String, default: null },
  status: { type: String, default: 'open' },
})

const emit = defineEmits(['overdue']) // Day 6: Kirim sinyal ke parent

const timeLeft = ref('')
const timePercent = ref(100)
let interval = null

const isDone = computed(() => ['resolved', 'closed'].includes(props.status))

const isOverdue = computed(() => {
  if (isDone.value || !props.deadline) return false
  return new Date() > new Date(props.deadline)
})

// Day 6: Logic warna dinamis berdasarkan persentase waktu
const statusClasses = computed(() => {
  if (timePercent.value > 50) return 'text-green-700 bg-green-50 border border-green-200'
  if (timePercent.value > 25) return 'text-yellow-700 bg-yellow-50 border border-yellow-200'
  return 'text-red-700 bg-red-50 border border-red-200' // Di bawah 25% waktu tersisa
})

const calculateTime = () => {
  if (!props.deadline || isDone.value) return

  const now = new Date()
  const deadline = new Date(props.deadline)
  const diff = deadline - now

  // Jika sudah telat
  if (diff <= 0) {
    timeLeft.value = 'OVERDUE'
    timePercent.value = 0
    emit('overdue') // Kabari parent kalau tiket ini telat
    return
  }

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  // Format tampilan text
  timeLeft.value = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`

  /**
   * Hitung persentase untuk indikator warna. 
   * Kita asumsikan SLA standard adalah 24 jam (86.400.000 ms)
   * agar warna berubah secara proporsional.
   */
  const standardSlaMs = 24 * 60 * 60 * 1000 
  timePercent.value = Math.max(0, Math.min(100, (diff / standardSlaMs) * 100))
}

onMounted(() => {
  calculateTime()
  // Update setiap menit agar hemat resource tapi tetap akurat
  interval = setInterval(calculateTime, 60000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>