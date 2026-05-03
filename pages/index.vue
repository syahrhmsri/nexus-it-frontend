<template>
  <div class="space-y-8">

    <!-- Loading Overlay -->
    <div v-if="dashStore.isLoading"
      class="fixed inset-0 bg-white/60 backdrop-blur-sm z-50
             flex items-center justify-center">
      <div class="flex flex-col items-center gap-3">
        <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent
                    rounded-full animate-spin"></div>
        <p class="text-slate-600 font-medium">Loading dashboard...</p>
      </div>
    </div>

    <!-- Welcome Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">
          Welcome back, {{ authStore.user?.full_name?.split(' ')[0] || 'Admin' }}! 👋
        </h1>
        <p class="text-slate-500 text-sm mt-1">
          {{ currentDate }} — Here's what's happening today
        </p>
      </div>
      <div class="flex gap-2">
        <a :href="`${config.public.apiBase}/api/reports/tickets/export`" target="_blank"
          class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200">
          📥 Download Report
        </a>
        <button @click="dashStore.fetchAll()"
          class="flex items-center gap-2 px-4 py-2 bg-white border
                 border-slate-200 rounded-xl text-sm text-slate-600
                 hover:bg-slate-50 transition shadow-sm font-medium">
          🔄 Refresh
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100
                  hover:shadow-md transition">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500">Active Tickets</p>
            <h3 class="text-3xl font-bold text-slate-800 mt-1">
              {{ dashStore.stats.activeTickets }}
            </h3>
            <NuxtLink to="/helpdesk"
              class="text-xs text-orange-500 hover:underline mt-1 inline-block">
              View all →
            </NuxtLink>
          </div>
          <div class="w-12 h-12 bg-orange-100 rounded-xl flex items-center
                      justify-center text-2xl">🎫</div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100
                  hover:shadow-md transition">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500">Total Assets</p>
            <h3 class="text-3xl font-bold text-slate-800 mt-1">
              {{ dashStore.stats.totalAssets }}
            </h3>
            <NuxtLink to="/assets"
              class="text-xs text-blue-500 hover:underline mt-1 inline-block">
              View all →
            </NuxtLink>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center
                      justify-center text-2xl">📦</div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100
                  hover:shadow-md transition">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500">Devices Online</p>
            <h3 class="text-3xl font-bold text-slate-800 mt-1">
              {{ dashStore.stats.devicesOnline }}/{{ dashStore.stats.devicesTotal }}
            </h3>
            <NuxtLink to="/network"
              class="text-xs text-green-500 hover:underline mt-1 inline-block">
              View network →
            </NuxtLink>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center
                      justify-center text-2xl">🌐</div>
        </div>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">

      <!-- Left: Alerts + Chart -->
      <div class="lg:col-span-2 space-y-6">

        <!-- Critical Alerts -->
        <section class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              🚨 Critical Alerts
              <span v-if="dashStore.alerts.length > 0"
                class="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {{ dashStore.alerts.length }}
              </span>
            </h3>
          </div>

          <div v-if="dashStore.alerts.length === 0" class="py-6 text-center">
            <p class="text-3xl mb-2">✅</p>
            <p class="text-slate-500 font-medium">All systems operational</p>
            <p class="text-slate-400 text-sm">No critical alerts at this time</p>
          </div>

          <div v-else class="space-y-3">
            <div v-for="alert in dashStore.alerts" :key="alert.id"
              class="flex items-center p-4 rounded-xl border-l-4"
              :class="alert.type === 'error'
                ? 'bg-red-50 border-red-500 text-red-700'
                : 'bg-yellow-50 border-yellow-500 text-yellow-700'">
              <span class="font-bold mr-3">
                {{ alert.type === 'error' ? '🔴' : '🟡' }}
              </span>
              <span class="flex-1 font-medium text-sm">{{ alert.message }}</span>
              <span class="text-xs opacity-60 ml-2">{{ alert.time }}</span>
            </div>
          </div>
        </section>

        <!-- Chart -->
        <section class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800">
              📈 Ticket Trend vs Asset Growth
            </h3>
            <span class="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
              Last 7 days
            </span>
          </div>
          <DashboardChart
            :labels="dashStore.chartData.labels"
            :ticket-data="dashStore.chartData.ticketCounts"
            :asset-data="dashStore.chartData.assetCounts"
            :is-loading="dashStore.isLoading"
          />
        </section>
      </div>

      <!-- Right: Recent Activity -->
      <div class="lg:col-span-1">
        <section class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
          <h3 class="text-lg font-bold text-slate-800 mb-5">Recent Activity</h3>

          <div v-if="dashStore.activities.length === 0" class="py-6 text-center">
            <p class="text-3xl mb-2">📋</p>
            <p class="text-slate-400 text-sm">No activity yet</p>
          </div>

          <div v-else
            class="relative space-y-5
                   before:absolute before:inset-0 before:ml-5 before:-translate-x-px
                   before:h-full before:w-0.5 before:bg-gradient-to-b
                   before:from-transparent before:via-slate-200 before:to-transparent">
            <div v-for="activity in dashStore.activities" :key="activity.id"
              class="relative flex items-start gap-3">
              <div class="w-10 h-10 shrink-0 flex items-center justify-center
                          rounded-full bg-white border-2 border-slate-200 text-sm z-10">
                {{ activity.icon }}
              </div>
              <div class="flex-1 min-w-0 pt-1">
                <p class="text-sm font-semibold text-slate-800 truncate">
                  {{ activity.user }}
                </p>
                <p class="text-xs text-slate-500 truncate">{{ activity.action }}</p>
              </div>
              <time class="text-[10px] font-bold text-slate-400 uppercase shrink-0 pt-1">
                {{ activity.date }}
              </time>
            </div>
          </div>
        </section>
      </div>

    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'default'
})

const authStore = useAuthStore()
const dashStore = useDashboardStore()
const config = useRuntimeConfig()

const currentDate = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

onMounted(async () => {
  await dashStore.fetchAll()
})
</script>