<!-- frontend/pages/helpdesk/create.vue -->
<template>
  <div class="max-w-2xl mx-auto space-y-6">

    <!-- Header -->
    <div class="flex items-center gap-4">
      <NuxtLink to="/helpdesk"
        class="p-2 hover:bg-slate-100 rounded-lg transition">
        ← Back
      </NuxtLink>
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Submit New Ticket</h1>
        <p class="text-slate-500 text-sm">Describe your IT issue</p>
      </div>
    </div>

    <!-- Form -->
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div class="space-y-5">

        <!-- Title -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1.5">
            Issue Title <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.title"
            type="text"
            placeholder="e.g. Cannot connect to VPN"
            class="w-full px-4 py-3 border rounded-xl text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="errors.title
              ? 'border-red-400'
              : 'border-slate-200'"
          />
          <p v-if="errors.title" class="text-red-500 text-xs mt-1">
            {{ errors.title }}
          </p>
        </div>

        <!-- Category + Priority Row -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">
              Category <span class="text-red-500">*</span>
            </label>
            <select
              v-model="form.category"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl
                     text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              :class="errors.category ? 'border-red-400' : 'border-slate-200'">
              <option value="">Select category</option>
              <option value="software">💻 Software</option>
              <option value="hardware">🖥️ Hardware</option>
              <option value="network">🌐 Network</option>
              <option value="access">🔐 Access</option>
              <option value="other">📋 Other</option>
            </select>
            <p v-if="errors.category" class="text-red-500 text-xs mt-1">
              {{ errors.category }}
            </p>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">
              Priority <span class="text-red-500">*</span>
            </label>
            <select
              v-model="form.priority"
              class="w-full px-4 py-3 border border-slate-200 rounded-xl
                     text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              :class="errors.priority ? 'border-red-400' : 'border-slate-200'">
              <option value="">Select priority</option>
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🟠 High</option>
              <option value="critical">🔴 Critical</option>
            </select>
            <p v-if="errors.priority" class="text-red-500 text-xs mt-1">
              {{ errors.priority }}
            </p>
          </div>
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1.5">
            Description <span class="text-red-500">*</span>
          </label>
          <textarea
            v-model="form.description"
            rows="5"
            placeholder="Describe the issue in detail..."
            class="w-full px-4 py-3 border rounded-xl text-sm resize-none
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
            :class="errors.description
              ? 'border-red-400'
              : 'border-slate-200'"
          ></textarea>
          <div class="flex justify-between mt-1">
            <p v-if="errors.description" class="text-red-500 text-xs">
              {{ errors.description }}
            </p>
            <p class="text-xs text-slate-400 ml-auto">
              {{ form.description.length }}/500
            </p>
          </div>
        </div>

        <!-- SLA Info -->
        <div v-if="form.priority"
          class="p-4 rounded-xl border"
          :class="{
            'bg-red-50 border-red-200':    form.priority === 'critical',
            'bg-orange-50 border-orange-200': form.priority === 'high',
            'bg-yellow-50 border-yellow-200': form.priority === 'medium',
            'bg-green-50 border-green-200':  form.priority === 'low',
          }">
          <p class="text-sm font-medium">
            ⏱ SLA: This ticket will be resolved within
            <strong>{{ slaText[form.priority] }}</strong>
          </p>
        </div>

        <!-- Submit Button -->
        <div class="flex gap-3 pt-2">
          <NuxtLink to="/helpdesk"
            class="flex-1 px-5 py-3 border border-slate-200 rounded-xl
                   text-sm font-medium text-slate-600 text-center
                   hover:bg-slate-50 transition">
            Cancel
          </NuxtLink>
          <button
            @click="handleSubmit"
            :disabled="ticketStore.isSubmitting"
            class="flex-1 px-5 py-3 bg-blue-600 text-white rounded-xl
                   text-sm font-semibold hover:bg-blue-700 transition
                   disabled:opacity-50 disabled:cursor-not-allowed">
            <span v-if="ticketStore.isSubmitting">
              ⏳ Submitting...
            </span>
            <span v-else>
              Submit Ticket
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'default' })

const ticketStore = useTicketStore()
const router = useRouter()

const form = reactive({
  title: '',
  category: '',
  priority: '',
  description: '',
})

const errors = reactive({
  title: '',
  category: '',
  priority: '',
  description: '',
})

const slaText = {
  critical: '2 hours',
  high: '8 hours',
  medium: '24 hours',
  low: '72 hours',
}

const validate = () => {
  errors.title = ''
  errors.category = ''
  errors.priority = ''
  errors.description = ''
  let valid = true

  if (!form.title.trim()) {
    errors.title = 'Title is required'
    valid = false
  } else if (form.title.length < 5) {
    errors.title = 'Title must be at least 5 characters'
    valid = false
  }

  if (!form.category) {
    errors.category = 'Category is required'
    valid = false
  }

  if (!form.priority) {
    errors.priority = 'Priority is required'
    valid = false
  }

  if (!form.description.trim()) {
    errors.description = 'Description is required'
    valid = false
  } else if (form.description.length < 20) {
    errors.description = 'Description must be at least 20 characters'
    valid = false
  }

  return valid
}

const handleSubmit = async () => {
  if (!validate()) return

  const ticket = await ticketStore.createTicket({
    title: form.title,
    category: form.category,
    priority: form.priority,
    description: form.description,
  })

  if (ticket) {
    await router.push(`/helpdesk/${ticket.id}`)
  }
}
</script>