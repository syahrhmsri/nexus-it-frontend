<script setup>
const authStore = useAuthStore()
const user = computed(() => authStore.user)

const menuItems = [
  { name: 'Dashboard', path: '/', icon: '📊', roles: ['admin', 'it_staff', 'user'] },
  { name: 'Helpdesk', path: '/helpdesk', icon: '🎫', roles: ['admin', 'it_staff', 'user'] },
  { name: 'Assets', path: '/assets', icon: '💻', roles: ['admin', 'it_staff'] },
  { name: 'Network', path: '/network', icon: '🌐', roles: ['admin', 'it_staff'] },
  { name: 'Users', path: '/users', icon: '👥', roles: ['admin'] },
  { name: 'Settings', path: '/settings', icon: '⚙️', roles: ['admin'] },
]

const filteredMenu = computed(() => {
  if (!user.value) return []
  return menuItems.filter(item => item.roles.includes(user.value.role))
})
</script>

<template>
  <aside class="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col shadow-2xl">
    <div class="p-6 border-b border-gray-800">
      <h1 class="text-2xl font-bold tracking-tighter flex items-center gap-2">
        <span class="text-blue-500">NEXUS</span> IT
      </h1>
      <p class="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Enterprise Platform</p>
    </div>

    <nav class="flex-1 p-4 space-y-2 overflow-y-auto mt-4">
      <NuxtLink 
        v-for="item in filteredMenu" 
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:bg-gray-800 group"
        active-class="bg-blue-600 shadow-lg shadow-blue-600/20 text-white font-bold"
      >
        <span class="text-lg group-hover:scale-110 transition-transform">{{ item.icon }}</span>
        <span class="text-sm tracking-wide">{{ item.name }}</span>
      </NuxtLink>
    </nav>

    <div class="p-6 border-t border-gray-800 bg-gray-900/50 backdrop-blur-sm">
      <div class="flex items-center gap-3 mb-4">
        <div class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm">
          {{ user?.name?.charAt(0) || 'U' }}
        </div>
        <div class="overflow-hidden">
          <p class="text-sm font-bold truncate">{{ user?.name || 'User' }}</p>
          <p class="text-[10px] text-gray-500 uppercase tracking-wider">{{ user?.role || 'Guest' }}</p>
        </div>
      </div>
      
      <button @click="authStore.logout()" 
        class="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-red-600/20 hover:text-red-400 rounded-lg transition-all text-xs font-bold border border-gray-700">
        <span>🚪</span> Logout
      </button>
    </div>
  </aside>
</template>

<style scoped>
.router-link-active {
  @apply bg-blue-600;
}
</style>