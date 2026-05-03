<script setup>
definePageMeta({
  layout: 'default'
})

const { get } = useApi()
const users = ref([])
const isLoading = ref(true)
const searchQuery = ref('')

const fetchUsers = async () => {
  try {
    isLoading.value = true
    const response = await get('/api/auth/users')
    if (response.success) {
      users.value = response.data.users
    }
  } catch (error) {
    console.error('Failed to fetch users:', error)
  } finally {
    isLoading.value = false
  }
}

const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  return users.value.filter(u => 
    u.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin': return 'bg-purple-100 text-purple-700 border-purple-200'
    case 'it_staff': return 'bg-blue-100 text-blue-700 border-blue-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

onMounted(fetchUsers)
</script>

<template>
  <div class="space-y-6">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 tracking-tight">User Management</h1>
        <p class="text-slate-500 text-sm mt-1">Manage system access and roles for all personnel.</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search users..." 
            class="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none w-64 shadow-sm"
          />
        </div>
        <button @click="fetchUsers" class="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm">
          🔄
        </button>
      </div>
    </div>

    <!-- Users Table Card -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div v-if="isLoading" class="p-12 flex flex-col items-center justify-center space-y-4">
        <div class="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p class="text-slate-500 font-medium">Loading users data...</p>
      </div>

      <div v-else-if="filteredUsers.length === 0" class="p-12 text-center">
        <p class="text-4xl mb-4">👥</p>
        <p class="text-slate-800 font-bold text-lg">No users found</p>
        <p class="text-slate-500 text-sm">Try adjusting your search query.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/50 border-b border-slate-100">
              <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Info</th>
              <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
              <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Join Date</th>
              <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-slate-50/50 transition-colors group">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 border border-slate-200">
                    {{ user.name.charAt(0) }}
                  </div>
                  <div>
                    <p class="text-sm font-bold text-slate-800">{{ user.name }}</p>
                    <p class="text-xs text-slate-500">{{ user.email }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <span :class="['px-3 py-1 rounded-full text-[10px] font-bold uppercase border', getRoleBadgeClass(user.role)]">
                  {{ user.role }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-slate-500">
                {{ new Date(user.created_at).toLocaleDateString('en-GB') }}
              </td>
              <td class="px-6 py-4 text-right">
                <button class="text-slate-400 hover:text-blue-600 transition-colors p-1 rounded-lg hover:bg-blue-50">
                  ⚙️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Summary Section -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-purple-50 border border-purple-100 p-4 rounded-xl">
        <p class="text-xs text-purple-600 font-bold uppercase mb-1">Admins</p>
        <p class="text-2xl font-black text-purple-800">{{ users.filter(u => u.role === 'admin').length }}</p>
      </div>
      <div class="bg-blue-50 border border-blue-100 p-4 rounded-xl">
        <p class="text-xs text-blue-600 font-bold uppercase mb-1">IT Staff</p>
        <p class="text-2xl font-black text-blue-800">{{ users.filter(u => u.role === 'it_staff').length }}</p>
      </div>
      <div class="bg-slate-50 border border-slate-200 p-4 rounded-xl">
        <p class="text-xs text-slate-600 font-bold uppercase mb-1">Total Users</p>
        <p class="text-2xl font-black text-slate-800">{{ users.length }}</p>
      </div>
    </div>
  </div>
</template>
