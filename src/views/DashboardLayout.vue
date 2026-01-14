<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../services/api'

const router = useRouter()

/* ---------------- PROFILE STATE ---------------- */
const profile = reactive({
  username: '',
  name: '',
  email: '',
  photoUrl: '',
  addresses: []
})

/* ---------------- FILE INPUT REF ---------------- */
const fileInput = ref(null)
const uploading = ref(false)

/* ---------------- LOAD PROFILE ---------------- */
const loadProfile = async () => {
  const u = localStorage.getItem('loggedUser')
  if (!u) {
    router.push('/auth')
    return
  }

  try {
    const res = await api.customer.get(u)
    if (res.ok) {
      Object.assign(profile, await res.json())
    }
  } catch (err) {
    console.error('Profile load failed:', err)
  }
}

/* ---------------- CLICK AVATAR ---------------- */
const triggerFileInput = () => {
  if (!fileInput.value) {
    console.error('File input not ready')
    return
  }
  fileInput.value.click()
}

/* ---------------- HANDLE UPLOAD ---------------- */
const handlePhotoUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // Optional: size check (2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('Image must be under 2MB')
    event.target.value = ''
    return
  }

  uploading.value = true

  const reader = new FileReader()
  reader.onload = async (e) => {
    try {
      // Preview instantly
      profile.photoUrl = e.target.result

      // Save to backend
      const res = await api.customer.update(profile.username, profile)
      if (!res.ok) throw new Error('Save failed')
    } catch (err) {
      console.error(err)
      alert('Photo upload failed')
    } finally {
      uploading.value = false
      event.target.value = '' // allow reselect same file
    }
  }

  reader.readAsDataURL(file)
}

/* ---------------- LOGOUT ---------------- */
const logout = () => {
  localStorage.clear()
  router.push('/auth')
}

onMounted(loadProfile)
</script>

<template>
  <div class="flex h-screen bg-slate-50 overflow-hidden">

    <!-- HIDDEN FILE INPUT (IMPORTANT: GLOBAL) -->
    <input
      type="file"
      ref="fileInput"
      @change="handlePhotoUpload"
      accept="image/*"
      style="display:none"
    />

    <!-- SIDEBAR -->
    <aside class="w-72 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
      <div class="h-20 flex items-center px-8 border-b border-slate-800">
        <span class="text-lg font-bold">AK's Company</span>
      </div>

      <nav class="flex-1 p-4 space-y-2 mt-4">
        <router-link
          to="/dashboard"
          active-class="bg-blue-600 text-white"
          class="flex px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          Dashboard
        </router-link>

        <router-link
          to="/dashboard/profile"
          active-class="bg-blue-600 text-white"
          class="flex px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          Personal Info
        </router-link>
      </nav>

      <div class="p-4 border-t border-slate-800">
        <button
          @click="logout"
          class="w-full px-4 py-3 text-red-400 hover:bg-slate-800 rounded-xl"
        >
          Sign Out
        </button>
      </div>
    </aside>

    <!-- MAIN -->
    <main class="flex-1 flex flex-col">

      <!-- HEADER -->
      <header class="h-20 bg-white border-b px-8 flex items-center justify-between">
        <h1 class="text-xl font-bold text-slate-800">Dashboard</h1>

        <div class="flex items-center gap-4">

          <!-- USER INFO -->
          <div class="text-right hidden sm:block">
            <div class="text-sm font-bold text-slate-700">
              {{ profile.name || profile.username }}
            </div>
            <div class="text-xs text-blue-600 uppercase">User</div>
          </div>

          <!-- AVATAR (CLICKABLE) -->
          <div
            @click="triggerFileInput"
            class="relative cursor-pointer group"
          >
            <div
              class="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-md
                     hover:ring-2 hover:ring-blue-500 transition"
            >
              <img
                v-if="profile.photoUrl"
                :src="profile.photoUrl"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400"
              >
                <i class="fas fa-user"></i>
              </div>
            </div>

            <!-- PENCIL ICON -->
            <div
              class="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-600 rounded-full
                     text-white flex items-center justify-center text-[10px]
                     border-2 border-white shadow-sm
                     pointer-events-none"
            >
              <i v-if="!uploading" class="fas fa-pencil-alt"></i>
              <i v-else class="fas fa-spinner fa-spin"></i>
            </div>
          </div>
        </div>
      </header>

      <!-- CONTENT -->
      <div class="flex-1 overflow-auto p-8">
        <router-view />
      </div>

    </main>
  </div>
</template>
