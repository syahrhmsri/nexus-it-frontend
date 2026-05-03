// middleware/auth.global.js
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // ✅ Tambah pengecekan process.client
  if (process.client) {
    authStore.initAuth()
  } else {
    // Server side: ambil token dari cookie request
    const tokenCookie = useCookie('auth_token')
    if (tokenCookie.value) {
      authStore.token = tokenCookie.value
    }
  }

  const publicPages = ['/login', '/forgot-password', '/reset-password']
  const isPublicPage = publicPages.includes(to.path)

  if (!authStore.isAuthenticated && !isPublicPage) {
    return navigateTo('/login')
  }

  if (authStore.isAuthenticated && to.path === '/login') {
    return navigateTo('/')
  }

  if (authStore.isAuthenticated && !authStore.user) {
    await authStore.fetchUser()
  }
})