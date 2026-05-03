// frontend/nuxt.config.ts
export default defineNuxtConfig({
  devtools: { enabled: true },
  compatibilityDate: '2026-05-02',

  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@vueuse/nuxt',
  ],

  pinia: {
    storesDirs: ['./stores/**'],
  },

  runtimeConfig: {
    public: {
      // Backend Express
      apiBase: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:5000',

      // ➕ Tambah NetWatch Service
      netwatchBase: process.env.NUXT_PUBLIC_NETWATCH_URL || 'http://localhost:8001',

      // ➕ Tambah Supabase
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || '',
      supabaseKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || '',
    }
  },

  app: {
    head: {
      title: 'NEXUS IT — Enterprise IT Platform',
      meta: [
        { name: 'description', content: 'Enterprise IT Management Platform' }
      ]
    }
  },

  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
        // ➕ Tambah Supabase agar tidak reload berlebih
        '@supabase/supabase-js',
      ]
    }
  }
})