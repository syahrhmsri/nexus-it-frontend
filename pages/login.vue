<!-- frontend/pages/login.vue -->
<template>
  <div class="w-full max-w-md">
    <!-- Card -->
    <div class="bg-white rounded-2xl shadow-2xl p-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-slate-800">🏢 NEXUS IT</h1>
        <p class="text-slate-500 mt-2">Enterprise IT Management Platform</p>
      </div>

      <!-- Error Alert -->
      <div v-if="authStore.error"
        class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 
               rounded-lg mb-6 text-sm">
        {{ authStore.error }}
      </div>

      <!-- Login Form -->
      <form @submit.prevent="handleLogin" class="space-y-5">
        <!-- Email -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            v-model="form.email"
            type="email"
            placeholder="admin@nexusit.com"
            required
            class="w-full px-4 py-3 border border-gray-300 rounded-lg
                   focus:outline-none focus:ring-2 focus:ring-blue-500
                   focus:border-transparent transition"
            :class="{ 'border-red-500': errors.email }"
          />
          <p v-if="errors.email" class="text-red-500 text-xs mt-1">
            {{ errors.email }}
          </p>
        </div>

        <!-- Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <div class="relative">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500
                     focus:border-transparent transition pr-12"
              :class="{ 'border-red-500': errors.password }"
            />
            <!-- Toggle show password -->
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                     hover:text-gray-600">
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
          <p v-if="errors.password" class="text-red-500 text-xs mt-1">
            {{ errors.password }}
          </p>
        </div>

        <!-- Forgot Password Link -->
        <div class="text-right">
          <NuxtLink to="/forgot-password"
            class="text-sm text-blue-600 hover:text-blue-800">
            Forgot password?
          </NuxtLink>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold
                 hover:bg-blue-700 transition disabled:opacity-50 
                 disabled:cursor-not-allowed">
          <span v-if="authStore.isLoading">
            ⏳ Signing in...
          </span>
          <span v-else>
            Sign In
          </span>
        </button>
      </form>

      <!-- Demo accounts info -->
      <div class="mt-6 p-4 bg-slate-50 rounded-lg">
        <p class="text-xs text-slate-500 font-medium mb-2">Demo Accounts:</p>
        <div class="space-y-1 text-xs text-slate-600">
          <p>👑 Admin: admin@nexusit.com / Admin@12345</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'auth'
})

const authStore = useAuthStore()
const showPassword = ref(false)

const form = reactive({
  email: '',
  password: ''
})

const errors = reactive({
  email: '',
  password: ''
})

const validateForm = () => {
  errors.email = ''
  errors.password = ''
  let isValid = true

  if (!form.email) {
    errors.email = 'Email is required'
    isValid = false
  } else if (!/\S+@\S+\.\S+/.test(form.email)) {
    errors.email = 'Please enter a valid email'
    isValid = false
  }

  if (!form.password) {
    errors.password = 'Password is required'
    isValid = false
  }

  return isValid
}

const handleLogin = async () => {
  if (!validateForm()) return

  // Memanggil action login dari store
  const success = await authStore.login(form.email, form.password)

  if (success) {
    await navigateTo('/')
  }
}
</script>