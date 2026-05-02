// frontend/nuxt.config.ts
export default defineNuxtConfig({
  devtools: { enabled: true },
  
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@vueuse/nuxt',
  ],
  
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:5000'
    }
  },
  
  app: {
    head: {
      title: 'NEXUS IT — Enterprise IT Platform',
      meta: [
        { name: 'description', content: 'Enterprise IT Management Platform' }
      ]
    }
  }
})
