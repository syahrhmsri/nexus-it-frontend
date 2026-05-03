// frontend/stores/dashboard.store.js
import { defineStore } from 'pinia'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    stats: {
      activeTickets: 0,
      totalAssets: 0,
      devicesOnline: 0,
      devicesTotal: 0,
    },
    alerts: [],
    activities: [],
    chartData: {
      labels: [],
      ticketCounts: [],
      assetCounts: [],
    },
    isLoading: false,
    error: null,
  }),

  actions: {
    async fetchStats() {
      const supabase = useSupabase()
      const config = useRuntimeConfig()
      const authStore = useAuthStore()

      try {
        // Tickets dari backend API
        const ticketRes = await $fetch(`${config.public.apiBase}/api/tickets/stats`, {
          headers: { Authorization: `Bearer ${authStore.token}` }
        }).catch(() => null)

        // Assets dari Supabase
        const { count: assetCount } = await supabase
          .from('assets')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active')

        // Devices dari NetWatch Service
        let devicesOnline = 0
        let devicesTotal = 0
        try {
          const netwatchRes = await fetch(`${config.public.netwatchBase}/api/stats`)
          const netwatchData = await netwatchRes.json()
          if (netwatchData.success) {
            devicesOnline = netwatchData.data.stats.online
            devicesTotal = netwatchData.data.stats.total
          }
        } catch (e) {
          console.warn('NetWatch Service unreachable:', e)
        }

        this.stats = {
          activeTickets: (ticketRes?.data?.open || 0) + (ticketRes?.data?.in_progress || 0),
          totalAssets: assetCount || 0,
          devicesOnline,
          devicesTotal,
        }

      } catch (err) {
        console.error('fetchStats error:', err)
      }
    },

    async fetchAlerts() {
      const supabase = useSupabase()
      const config = useRuntimeConfig()
      const authStore = useAuthStore()

      try {
        const allAlerts = []

        // 1. Critical tickets dari backend
        const ticketRes = await $fetch(`${config.public.apiBase}/api/tickets?priority=critical&status=open`, {
          headers: { Authorization: `Bearer ${authStore.token}` }
        }).catch(() => null)

        ticketRes?.data?.tickets?.slice(0, 2).forEach(ticket => {
          allAlerts.push({
            id: `ticket-${ticket.id}`,
            type: 'error',
            message: `Critical Ticket: ${ticket.title}`,
            time: timeAgo(ticket.created_at),
            link: `/helpdesk/${ticket.id}`
          })
        })

        // 2. Offline devices dari NetWatch
        try {
          const netwatchRes = await fetch(`${config.public.netwatchBase}/api/devices`)
          const netwatchData = await netwatchRes.json()
          if (netwatchData.success) {
            const offline = netwatchData.data.filter(d => d.status === 'offline')
            offline.slice(0, 2).forEach(device => {
              allAlerts.push({
                id: `device-${device.ip}`,
                type: 'error',
                message: `Device Offline: ${device.hostname || device.ip}`,
                time: 'Offline',
                link: `/network`
              })
            })
          }
        } catch (e) {}

        // 3. Expiring licenses dari Supabase
        const thirtyDays = new Date()
        thirtyDays.setDate(thirtyDays.getDate() + 30)

        const { data: licenses } = await supabase
          .from('software_licenses')
          .select('id, software_name, expiry_date')
          .eq('status', 'active')
          .lt('expiry_date', thirtyDays.toISOString())
          .limit(2)

        licenses?.forEach(license => {
          allAlerts.push({
            id: `license-${license.id}`,
            type: 'warning',
            message: `License Expiring: ${license.software_name}`,
            time: new Date(license.expiry_date).toLocaleDateString('id-ID'),
            link: `/assets`
          })
        })

        this.alerts = allAlerts.slice(0, 5)

      } catch (err) {
        console.error('fetchAlerts error:', err)
      }
    },

    async fetchActivities() {
      const supabase = useSupabase()
      try {
        const { data } = await supabase
          .from('audit_logs')
          .select('id, action, module, detail, created_at')
          .order('created_at', { ascending: false })
          .limit(6)

        this.activities = data?.map(log => ({
          id: log.id,
          user: 'IT Staff',
          action: log.detail || log.action,
          icon: this.getModuleIcon(log.module),
          date: timeAgo(log.created_at),
        })) || []

      } catch (err) {
        console.error('fetchActivities error:', err)
      }
    },

    async fetchChartData() {
      const supabase = useSupabase()
      try {
        const labels = []
        const ticketCounts = []
        const assetCounts = []

        for (let i = 6; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const dateStr = date.toISOString().split('T')[0]

          labels.push(date.toLocaleDateString('id-ID', {
            weekday: 'short', day: 'numeric'
          }))

          const { count: tCount } = await supabase
            .from('tickets')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', dateStr)
            .lt('created_at', new Date(date.getTime() + 86400000).toISOString().split('T')[0])

          ticketCounts.push(tCount || 0)

          const { count: aCount } = await supabase
            .from('assets')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', dateStr)
            .lt('created_at', new Date(date.getTime() + 86400000).toISOString().split('T')[0])

          assetCounts.push(aCount || 0)
        }

        this.chartData = { labels, ticketCounts, assetCounts }

      } catch (err) {
        console.error('fetchChartData error:', err)
      }
    },

    async fetchAll() {
      this.isLoading = true
      await Promise.all([
        this.fetchStats(),
        this.fetchAlerts(),
        this.fetchActivities(),
        this.fetchChartData(),
      ])
      this.isLoading = false
    },

    getModuleIcon(module) {
      const icons = {
        helpdesk: '🎫', assets: '📦',
        network: '🌐', auth: '🔐', system: '⚙️'
      }
      return icons[module] || '📋'
    }
  }
})

// Helpers
function timeAgo(dateStr) {
  if (!dateStr) return '-'
  const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000)
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}