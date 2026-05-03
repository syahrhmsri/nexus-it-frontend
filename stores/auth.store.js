// stores/auth.store.js
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null, // ✅ Jangan pakai useCookie di state langsung
    isLoading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isITStaff: (state) => ['it_staff', 'super_admin', 'admin'].includes(state.user?.role),
    isSuperAdmin: (state) => ['super_admin', 'admin'].includes(state.user?.role),
  },

  actions: {
    // ✅ Dipanggil saat app pertama load
    initAuth() {
      if (process.client) {
        const token = useCookie('auth_token').value
        if (token) {
          this.token = token
        }
      }
    },

    async fetchUser() {
      if (!this.token) return

      try {
        const config = useRuntimeConfig()
        const response = await $fetch(`${config.public.apiBase}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${this.token}`
          }
        })

        if (response.success) {
          this.user = response.data.user
        }
      } catch (err) {
        console.error('Fetch User Error:', err)
        // ✅ Jangan panggil this.logout() di sini
        // karena akan trigger useCookie di luar context
        this.token = null
        this.user = null
        if (process.client) {
          document.cookie = 'auth_token=; Max-Age=0; path=/'
          await navigateTo('/login')
        }
      }
    },

    async login(email, password) {
      this.isLoading = true
      this.error = null

      try {
        const config = useRuntimeConfig()
        const response = await $fetch(`${config.public.apiBase}/api/auth/login`, {
          method: 'POST',
          body: { email, password }
        })

        if (response.success) {
          this.token = response.data.token
          this.user = response.data.user

          // ✅ useCookie aman dipanggil di sini (dalam Vue context)
          const tokenCookie = useCookie('auth_token', { maxAge: 60 * 60 * 24 })
          tokenCookie.value = response.data.token
          return true
        }

        return false

      } catch (err) {
        this.error = err.data?.message || 'Login gagal.'
        return false
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      this.token = null
      this.user = null

      // ✅ Fix: hapus cookie tanpa useCookie
      if (process.client) {
        document.cookie = 'auth_token=; Max-Age=0; path=/'
      }

      await navigateTo('/login')
    }
  }
})