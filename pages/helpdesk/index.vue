<!-- frontend/pages/helpdesk/index.vue -->
<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">🎫 ResolveIQ</h1>
        <p class="text-slate-500 text-sm mt-1">IT Helpdesk & Ticketing System</p>
      </div>
      <div class="flex gap-2">
        <a :href="`${config.public.apiBase}/api/reports/tickets/export`" target="_blank"
          class="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200
                 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition shadow-sm">
          <span>📥 Export CSV</span>
        </a>
        <NuxtLink to="/helpdesk/create"
          class="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white
                 rounded-xl font-semibold hover:bg-blue-700 transition shadow-sm">
          + New Ticket
        </NuxtLink>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <p class="text-sm text-slate-500">Open</p>
        <p class="text-3xl font-bold text-orange-500 mt-1">
          {{ ticketStore.stats.open }}
        </p>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <p class="text-sm text-slate-500">In Progress</p>
        <p class="text-3xl font-bold text-blue-500 mt-1">
          {{ ticketStore.stats.in_progress }}
        </p>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <p class="text-sm text-slate-500">Resolved</p>
        <p class="text-3xl font-bold text-green-500 mt-1">
          {{ ticketStore.stats.resolved }}
        </p>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <p class="text-sm text-slate-500">Overdue</p>
        <p class="text-3xl font-bold text-red-500 mt-1">
          {{ ticketStore.stats.overdue }}
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
      <div class="flex flex-wrap gap-3">

        <!-- Search -->
        <div class="flex-1 min-w-48">
          <input
            v-model="searchQuery"
            @input="handleSearch"
            type="text"
            placeholder="🔍 Search tickets..."
            class="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <!-- Status Filter -->
        <select
          @change="ticketStore.setFilter('status', $event.target.value)"
          class="px-4 py-2 border border-slate-200 rounded-xl text-sm
                 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <!-- Priority Filter -->
        <select
          @change="ticketStore.setFilter('priority', $event.target.value)"
          class="px-4 py-2 border border-slate-200 rounded-xl text-sm
                 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Priority</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <!-- Category Filter -->
        <select
          @change="ticketStore.setFilter('category', $event.target.value)"
          class="px-4 py-2 border border-slate-200 rounded-xl text-sm
                 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Category</option>
          <option value="software">Software</option>
          <option value="hardware">Hardware</option>
          <option value="network">Network</option>
          <option value="access">Access</option>
          <option value="other">Other</option>
        </select>

        <!-- Reset -->
        <button
          @click="ticketStore.resetFilters()"
          class="px-4 py-2 border border-slate-200 rounded-xl text-sm
                 text-slate-600 hover:bg-slate-50 transition">
          Reset
        </button>
      </div>
    </div>

    <!-- Ticket Table -->
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

      <!-- Loading -->
      <div v-if="ticketStore.isLoading" class="p-12 text-center">
        <div class="w-10 h-10 border-4 border-blue-500 border-t-transparent
                    rounded-full animate-spin mx-auto"></div>
        <p class="text-slate-400 mt-3">Loading tickets...</p>
      </div>

      <!-- Empty -->
      <div v-else-if="ticketStore.tickets.length === 0"
        class="p-12 text-center">
        <p class="text-4xl mb-3">🎫</p>
        <p class="text-slate-500 font-medium">No tickets found</p>
        <p class="text-slate-400 text-sm mt-1">
          Create a new ticket to get started
        </p>
        <NuxtLink to="/helpdesk/create"
          class="inline-block mt-4 px-5 py-2 bg-blue-600 text-white
                 rounded-xl text-sm font-medium hover:bg-blue-700 transition">
          + New Ticket
        </NuxtLink>
      </div>

      <!-- Table -->
      <table v-else class="w-full">
        <thead class="bg-slate-50 border-b border-slate-100">
          <tr>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Ticket
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Category
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Priority
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Status
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              SLA
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Submitted By
            </th>
            <th class="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
              Action
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="ticket in ticketStore.tickets" :key="ticket.id"
            class="hover:bg-slate-50 transition">

            <!-- Ticket Info -->
            <td class="px-6 py-4">
              <p class="font-semibold text-slate-800 text-sm">
                {{ ticket.title }}
              </p>
              <p class="text-xs text-slate-400 mt-0.5">
                {{ ticket.ticket_code }}
              </p>
            </td>

            <!-- Category -->
            <td class="px-6 py-4">
              <span class="text-xs px-2.5 py-1 rounded-full bg-slate-100
                           text-slate-600 font-medium capitalize">
                {{ ticket.category }}
              </span>
            </td>

            <!-- Priority Badge -->
            <td class="px-6 py-4">
              <span class="text-xs px-2.5 py-1 rounded-full font-bold capitalize"
                :class="{
                  'bg-red-100 text-red-700':    ticket.priority === 'critical',
                  'bg-orange-100 text-orange-700': ticket.priority === 'high',
                  'bg-yellow-100 text-yellow-700': ticket.priority === 'medium',
                  'bg-green-100 text-green-700':   ticket.priority === 'low',
                }">
                {{ ticket.priority }}
              </span>
            </td>

            <!-- Status Badge -->
            <td class="px-6 py-4">
              <span class="text-xs px-2.5 py-1 rounded-full font-bold capitalize"
                :class="{
                  'bg-blue-100 text-blue-700':   ticket.status === 'open',
                  'bg-purple-100 text-purple-700': ticket.status === 'in_progress',
                  'bg-green-100 text-green-700': ticket.status === 'resolved',
                  'bg-slate-100 text-slate-600': ticket.status === 'closed',
                }">
                {{ ticket.status.replace('_', ' ') }}
              </span>
            </td>

            <!-- SLA Timer -->
            <td class="px-6 py-4">
              <SLATimer :deadline="ticket.sla_deadline" :status="ticket.status" />
            </td>

            <!-- Submitter -->
            <td class="px-6 py-4">
              <p class="text-sm text-slate-600">
                {{ ticket.submitter?.name || '-' }}
              </p>
            </td>

            <!-- Action -->
            <td class="px-6 py-4">
              <NuxtLink :to="`/helpdesk/${ticket.id}`"
                class="text-blue-600 hover:text-blue-800 text-sm font-medium">
                View →
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'default' })

const ticketStore = useTicketStore()
const config = useRuntimeConfig()

// Search dengan debounce
const searchQuery = ref('')
let searchTimeout = null

const handleSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    ticketStore.setFilter('search', searchQuery.value)
  }, 500)
}

onMounted(async () => {
  await Promise.all([
    ticketStore.fetchTickets(),
    ticketStore.fetchStats(),
  ])
})
</script>