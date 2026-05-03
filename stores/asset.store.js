import { defineStore } from 'pinia'

export const useAssetStore = defineStore('asset', {
  state: () => ({
    assets: [],
    currentAsset: null,
    maintenances: [],
    licenses: [],
    stats: null,
    isLoading: false,
    error: null,
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0
    },
    filters: {
      status: '',
      category: '',
      condition: '',
      search: '',
      maintenance_due: ''
    }
  }),

  actions: {
    // AMBIL DAFTAR ASSET
    async fetchAssets() {
      this.isLoading = true
      try {
        const { get } = useApi()
        // Membersihkan filter yang kosong
        const activeFilters = Object.fromEntries(
          Object.entries(this.filters).filter(([_, v]) => v !== '')
        )
        
        const params = new URLSearchParams({
          page: this.pagination.page,
          limit: this.pagination.limit,
          ...activeFilters
        })

        const response = await get(`/api/assets?${params}`)
        if (response.success) {
          this.assets = response.data.assets
          this.pagination = {
            ...response.data.pagination,
            // Hitung total halaman jika backend tidak mengirimkannya
            totalPages: Math.ceil(response.data.pagination.total / this.pagination.limit)
          }
        }
      } catch (err) {
        this.error = 'Gagal memuat daftar asset'
      } finally {
        this.isLoading = false
      }
    },

    // AMBIL DETAIL ASSET BERDASARKAN ID
    async fetchAssetById(id) {
      this.isLoading = true
      try {
        const { get } = useApi()
        const response = await get(`/api/assets/${id}`)
        if (response.success) {
          this.currentAsset = response.data.asset
        }
      } catch (err) {
        this.error = 'Asset tidak ditemukan'
      } finally {
        this.isLoading = false
      }
    },

    // BUAT ASSET BARU (Mendukung Upload Foto)
    async createAsset(formData) {
      this.isLoading = true
      try {
        // Gunakan fetch manual khusus untuk FormData karena useApi biasanya pakai JSON
        const config = useRuntimeConfig()
        const token = useCookie('auth_token').value

        const response = await fetch(`${config.public.apiBase}/api/assets`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}` 
            // Jangan set 'Content-Type', biar browser otomatis set boundary untuk FormData
          },
          body: formData
        })
        
        const data = await response.json()
        if (data.success) {
          await this.fetchAssets()
          return { success: true, asset: data.data.asset }
        }
        return { success: false, message: data.message }
      } catch (err) {
        return { success: false, message: 'Gagal menghubungi server' }
      } finally {
        this.isLoading = false
      }
    },

    // UPDATE ASSET (Mendukung Upload Foto)
    async updateAsset(id, formData) {
      this.isLoading = true
      try {
        const config = useRuntimeConfig()
        const token = useCookie('auth_token').value

        const response = await fetch(`${config.public.apiBase}/api/assets/${id}`, {
          method: 'PUT',
          headers: { 
            'Authorization': `Bearer ${token}` 
          },
          body: formData
        })
        
        const data = await response.json()
        if (data.success) {
          await this.fetchAssetById(id)
          return { success: true }
        }
        return { success: false, message: data.message }
      } catch (err) {
        return { success: false, message: 'Gagal menghubungi server' }
      } finally {
        this.isLoading = false
      }
    },

    // DELETE ASSET
    async deleteAsset(id) {
      this.isLoading = true
      try {
        const { del } = useApi()
        const response = await del(`/api/assets/${id}`)
        if (response.success) {
          await this.fetchAssets()
          return true
        }
        return false
      } catch (err) {
        return false
      } finally {
        this.isLoading = false
      }
    },

    // AMBIL STATISTIK ASSET
    async fetchStats() {
      try {
        const { get } = useApi()
        const response = await get('/api/assets/stats')
        if (response.success) {
          this.stats = response.data.stats
        }
      } catch (error) {
        console.error('Stats error:', error)
      }
    },

    // FILTER & PAGINATION HELPERS
    setFilter(key, value) {
      this.filters[key] = value
      this.pagination.page = 1
      this.fetchAssets()
    },

    setPage(page) {
      this.pagination.page = page
      this.fetchAssets()
    }
  }
})