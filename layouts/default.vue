<template>
  <div class="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
    <!-- SIDEBAR -->
    <aside class="w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col fixed h-full shadow-2xl z-20">
      <div class="p-6 flex items-center space-x-3 bg-slate-900/50 backdrop-blur-md">
        <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-600/30">
          🏢
        </div>
        <div>
          <h2 class="text-lg font-black tracking-tight leading-none">NEXUS IT</h2>
          <p class="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Platform</p>
        </div>
      </div>

      <nav class="flex-1 px-4 space-y-1 mt-6">
        <div v-for="item in menuItems" :key="item.path">
          <NuxtLink
            :to="item.path"
            class="flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group"
            active-class="bg-blue-600 text-white shadow-xl shadow-blue-600/20 font-bold"
            :class="[route.path === item.path ? '' : 'text-slate-400 hover:text-white hover:bg-slate-800']"
          >
            <span class="text-lg transition-transform group-hover:scale-110">{{ item.icon }}</span>
            <span class="text-sm font-medium tracking-wide">{{ item.name }}</span>
          </NuxtLink>
        </div>
      </nav>

      <div class="p-4 border-t border-slate-800 bg-slate-900/50">
        <button
          @click="authStore.logout()"
          class="w-full flex items-center justify-center space-x-3 px-4 py-3 
                 bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 rounded-xl transition-all font-bold text-xs border border-slate-700"
        >
          <span>🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>

    <!-- MAIN WRAPPER -->
    <div class="flex-1 ml-64 flex flex-col min-h-screen transition-all duration-500">
      <!-- NAVBAR -->
      <header class="bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 flex items-center 
                     justify-between px-8 sticky top-0 z-10">
        <div class="flex items-center gap-4">
          <div class="h-6 w-1 bg-blue-600 rounded-full"></div>
          <h1 class="text-slate-800 font-black tracking-tight text-lg">{{ pageTitle }}</h1>
        </div>

        <div class="flex items-center space-x-6">
          <!-- Notification Bell -->
          <div class="relative cursor-pointer hover:scale-110 transition group"
               @click="navigateTo('/helpdesk')">
            <span class="text-xl group-hover:drop-shadow-md">🔔</span>
            <span v-if="notifCount > 0"
                  class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] 
                         w-4 h-4 flex items-center justify-center rounded-full font-black border-2 border-white animate-bounce">
              {{ notifCount > 9 ? '9+' : notifCount }}
            </span>
          </div>

          <!-- User Profile -->
          <div class="flex items-center space-x-3 border-l pl-6 border-slate-200">
            <div class="text-right">
              <p class="text-sm font-black text-slate-800 leading-tight">
                {{ authStore.user?.name || 'Admin' }}
              </p>
              <p class="text-[9px] uppercase tracking-widest text-slate-400 font-black">
                {{ authStore.user?.role }}
              </p>
            </div>
            <div class="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-700 
                        rounded-full border-2 border-white shadow-lg 
                        flex items-center justify-center text-white font-black text-sm">
              {{ authStore.user?.name?.charAt(0) || 'A' }}
            </div>
          </div>
        </div>
      </header>

      <!-- CONTENT AREA -->
      <main class="p-8 flex-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
const authStore = useAuthStore()
const route = useRoute()
const dashStore = useDashboardStore()

const pageTitles = {
  '/': 'Dashboard Analytics',
  '/helpdesk': 'ResolveIQ — IT Helpdesk',
  '/assets': 'AssetPulse — Asset Management',
  '/network': 'NetWatch — Network Monitor',
  '/users': 'Identity — User Management',
  '/settings': 'System Settings',
}

const pageTitle = computed(() => {
  if (pageTitles[route.path]) return pageTitles[route.path]
  if (route.path.startsWith('/helpdesk')) return 'ResolveIQ — Ticket Management'
  if (route.path.startsWith('/assets')) return 'AssetPulse — Inventory'
  return 'NEXUS IT PLATFORM'
})

const notifCount = computed(() => dashStore.alerts.length)

const allMenus = [
  { name: 'Dashboard', path: '/',         icon: '📊', roles: ['admin', 'it_staff', 'user'] },
  { name: 'Helpdesk',  path: '/helpdesk', icon: '🎫', roles: ['admin', 'it_staff', 'user'] },
  { name: 'Assets',    path: '/assets',   icon: '📦', roles: ['admin', 'it_staff'] },
  { name: 'Network',   path: '/network',  icon: '🌐', roles: ['admin', 'it_staff'] },
  { name: 'Users',     path: '/users',    icon: '👥', roles: ['admin'] },
  { name: 'Settings',  path: '/settings', icon: '⚙️', roles: ['admin', 'it_staff', 'user'] },
]

const menuItems = computed(() => {
  const role = authStore.user?.role || 'user'
  return allMenus.filter(item => item.roles.includes(role))
})

onMounted(async () => {
  if (authStore.isAuthenticated) {
    await dashStore.fetchAll()
  }
})
</script>