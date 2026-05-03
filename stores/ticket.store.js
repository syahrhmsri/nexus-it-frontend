// frontend/stores/ticket.store.js
import { defineStore } from 'pinia'

export const useTicketStore = defineStore('ticket', {
  state: () => ({
    tickets: [],
    currentTicket: null,
    ticketUpdates: [],
    stats: {
      open: 0,
      in_progress: 0,
      resolved: 0,
      overdue: 0,
    },
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
    },
    filters: {
      status: '',
      priority: '',
      category: '',
      search: '',
    },
    isLoading: false,
    isSubmitting: false,
    error: null,
  }),

  getters: {
    totalTickets: (state) => state.tickets.length,
    openTickets: (state) => state.tickets.filter(t => t.status === 'open'),
  },

  actions: {
    async fetchTickets() {
      this.isLoading = true
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const params = new URLSearchParams()
        if (this.filters.status) params.append('status', this.filters.status)
        if (this.filters.priority) params.append('priority', this.filters.priority)
        if (this.filters.category) params.append('category', this.filters.category)
        if (this.filters.search) params.append('search', this.filters.search)
        params.append('page', this.pagination.page)
        params.append('limit', this.pagination.limit)

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets?${params}`,
          {
            headers: { Authorization: `Bearer ${authStore.token}` }
          }
        )

        if (response.success) {
          this.tickets = response.data.tickets
          this.pagination.total = response.data.pagination.total
        }
      } catch (err) {
        this.error = 'Failed to fetch tickets.'
        console.error(err)
      } finally {
        this.isLoading = false
      }
    },

    async fetchTicketById(id) {
      this.isLoading = true
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets/${id}`,
          {
            headers: { Authorization: `Bearer ${authStore.token}` }
          }
        )

        if (response.success) {
          this.currentTicket = response.data.ticket
        }
      } catch (err) {
        this.error = 'Ticket not found.'
      } finally {
        this.isLoading = false
      }
    },

    async fetchStats() {
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets/stats`,
          {
            headers: { Authorization: `Bearer ${authStore.token}` }
          }
        )

        if (response.success) {
          this.stats = response.data
        }
      } catch (err) {
        console.error('fetchStats error:', err)
      }
    },

    async createTicket(ticketData) {
      this.isSubmitting = true
      this.error = null
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${authStore.token}` },
            body: ticketData,
          }
        )

        if (response.success) {
          // Tambah tiket baru ke list
          this.tickets.unshift(response.data.ticket)
          this.stats.open += 1
          return response.data.ticket
        }
      } catch (err) {
        this.error = err.data?.message || 'Failed to create ticket.'
        return null
      } finally {
        this.isSubmitting = false
      }
    },

    async updateStatus(id, status, message = '') {
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets/${id}/status`,
          {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${authStore.token}` },
            body: { status, message },
          }
        )

        if (response.success) {
          // Update di list
          const idx = this.tickets.findIndex(t => t.id === id)
          if (idx !== -1) this.tickets[idx] = response.data.ticket
          // Update current ticket
          if (this.currentTicket?.id === id) {
            this.currentTicket = response.data.ticket
          }
          return true
        }
      } catch (err) {
        this.error = 'Failed to update status.'
        return false
      }
    },

    async fetchTicketUpdates(id) {
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets/${id}/updates`,
          {
            headers: { Authorization: `Bearer ${authStore.token}` }
          }
        )

        if (response.success) {
          this.ticketUpdates = response.data.updates
        }
      } catch (err) {
        console.error('fetchUpdates error:', err)
      }
    },

    async addComment(id, message) {
      try {
        const config = useRuntimeConfig()
        const authStore = useAuthStore()

        const response = await $fetch(
          `${config.public.apiBase}/api/tickets/${id}/updates`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${authStore.token}` },
            body: { message },
          }
        )

        if (response.success) {
          this.ticketUpdates.push(response.data.update)
          return true
        }
      } catch (err) {
        this.error = 'Failed to add comment.'
        return false
      }
    },

    setFilter(key, value) {
      this.filters[key] = value
      this.pagination.page = 1
      this.fetchTickets()
    },

    resetFilters() {
      this.filters = { status: '', priority: '', category: '', search: '' }
      this.pagination.page = 1
      this.fetchTickets()
    },
  }
})