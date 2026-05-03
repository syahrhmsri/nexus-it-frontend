<!-- frontend/pages/helpdesk/[id].vue -->
<template>
  <div class="space-y-6">

    <!-- Loading -->
    <div v-if="ticketStore.isLoading" class="flex justify-center py-12">
      <div class="w-10 h-10 border-4 border-blue-500 border-t-transparent
                  rounded-full animate-spin"></div>
    </div>

    <template v-else-if="ticketStore.currentTicket">
      <!-- Header -->
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4">
          <NuxtLink to="/helpdesk"
            class="p-2 hover:bg-slate-100 rounded-lg transition text-slate-500">
            ←
          </NuxtLink>
          <div>
            <div class="flex items-center gap-3">
              <h1 class="text-xl font-bold text-slate-800">
                {{ ticket.title }}
              </h1>
              <span class="text-xs px-2.5 py-1 rounded-full font-bold capitalize"
                :class="{
                  'bg-blue-100 text-blue-700':     ticket.status === 'open',
                  'bg-purple-100 text-purple-700': ticket.status === 'in_progress',
                  'bg-green-100 text-green-700':   ticket.status === 'resolved',
                  'bg-slate-100 text-slate-600':   ticket.status === 'closed',
                }">
                {{ ticket.status.replace('_', ' ') }}
              </span>
            </div>
            <p class="text-slate-400 text-sm mt-1">{{ ticket.ticket_code }}</p>
          </div>
        </div>

        <!-- Action Buttons (IT Staff/Admin only) -->
        <div v-if="authStore.user?.role !== 'user'"
          class="flex gap-2">
          <button
            v-if="ticket.status === 'open'"
            @click="handleUpdateStatus('in_progress')"
            class="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm
                   font-medium hover:bg-purple-700 transition">
            Start Progress
          </button>
          <button
            v-if="ticket.status === 'in_progress'"
            @click="handleUpdateStatus('resolved')"
            class="px-4 py-2 bg-green-600 text-white rounded-xl text-sm
                   font-medium hover:bg-green-700 transition">
            Mark Resolved ✓
          </button>
          <button
            v-if="ticket.status === 'resolved'"
            @click="handleUpdateStatus('closed')"
            class="px-4 py-2 bg-slate-600 text-white rounded-xl text-sm
                   font-medium hover:bg-slate-700 transition">
            Close Ticket
          </button>
        </div>
      </div>

      <!-- Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Left: Ticket Details + Comments -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Ticket Details -->
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 class="font-bold text-slate-800 mb-4">📋 Description</h3>
            <p class="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {{ ticket.description }}
            </p>
          </div>

          <!-- Comments Timeline -->
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 class="font-bold text-slate-800 mb-5">💬 Updates & Comments</h3>

            <!-- Empty comments -->
            <div v-if="ticketStore.ticketUpdates.length === 0"
              class="text-center py-6">
              <p class="text-slate-400 text-sm">No updates yet</p>
            </div>

            <!-- Comments list -->
            <div v-else class="space-y-4 mb-6">
              <div v-for="update in ticketStore.ticketUpdates"
                :key="update.id"
                class="flex gap-3">
                <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center
                            justify-center text-white text-xs font-bold shrink-0">
                  {{ update.user?.name?.charAt(0) || '?' }}
                </div>
                <div class="flex-1">
                  <div class="bg-slate-50 rounded-xl p-4">
                    <div class="flex items-center gap-2 mb-2">
                      <p class="text-sm font-semibold text-slate-800">
                        {{ update.user?.name || 'System' }}
                      </p>
                      <span v-if="update.status_change"
                        class="text-xs px-2 py-0.5 bg-blue-100
                               text-blue-700 rounded-full capitalize">
                        → {{ update.status_change.replace('_', ' ') }}
                      </span>
                    </div>
                    <p class="text-sm text-slate-600">{{ update.message }}</p>
                  </div>
                  <p class="text-xs text-slate-400 mt-1 ml-1">
                    {{ formatDate(update.created_at) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Add Comment Form -->
            <div class="border-t pt-4">
              <textarea
                v-model="commentText"
                rows="3"
                placeholder="Add a comment or update..."
                class="w-full px-4 py-3 border border-slate-200 rounded-xl
                       text-sm resize-none focus:outline-none
                       focus:ring-2 focus:ring-blue-500"
              ></textarea>
              <div class="flex justify-end mt-2">
                <button
                  @click="handleAddComment"
                  :disabled="!commentText.trim()"
                  class="px-5 py-2 bg-blue-600 text-white rounded-xl text-sm
                         font-medium hover:bg-blue-700 transition
                         disabled:opacity-40 disabled:cursor-not-allowed">
                  Send Comment
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Ticket Info -->
        <div class="space-y-4">
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 class="font-bold text-slate-800 mb-4">ℹ️ Ticket Info</h3>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Priority</span>
                <span class="font-semibold capitalize px-2 py-0.5 rounded-full text-xs"
                  :class="{
                    'bg-red-100 text-red-700':       ticket.priority === 'critical',
                    'bg-orange-100 text-orange-700': ticket.priority === 'high',
                    'bg-yellow-100 text-yellow-700': ticket.priority === 'medium',
                    'bg-green-100 text-green-700':   ticket.priority === 'low',
                  }">
                  {{ ticket.priority }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Category</span>
                <span class="font-medium capitalize">{{ ticket.category }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Submitted By</span>
                <span class="font-medium">
                  {{ ticket.submitter?.name || '-' }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Assigned To</span>
                <span class="font-medium">
                  {{ ticket.assignee?.name || 'Unassigned' }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Created</span>
                <span class="font-medium">
                  {{ formatDate(ticket.created_at) }}
                </span>
              </div>
              <div class="pt-2 border-t">
                <p class="text-slate-500 mb-1">SLA Deadline</p>
                <SLATimer
                  :deadline="ticket.sla_deadline"
                  :status="ticket.status"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Not Found -->
    <div v-else class="text-center py-12">
      <p class="text-4xl mb-3">🔍</p>
      <p class="text-slate-500">Ticket not found</p>
      <NuxtLink to="/helpdesk"
        class="inline-block mt-4 text-blue-600 hover:underline text-sm">
        ← Back to Helpdesk
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'default' })

const route = useRoute()
const ticketStore = useTicketStore()
const authStore = useAuthStore()
const commentText = ref('')

const ticket = computed(() => ticketStore.currentTicket)

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

const handleUpdateStatus = async (status) => {
  await ticketStore.updateStatus(ticket.value.id, status)
}

const handleAddComment = async () => {
  if (!commentText.value.trim()) return
  const success = await ticketStore.addComment(
    ticket.value.id,
    commentText.value
  )
  if (success) commentText.value = ''
}

onMounted(async () => {
  await Promise.all([
    ticketStore.fetchTicketById(route.params.id),
    ticketStore.fetchTicketUpdates(route.params.id),
  ])
})
</script>