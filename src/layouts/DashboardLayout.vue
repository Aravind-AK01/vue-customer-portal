<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';

const router = useRouter();
const profile = reactive({ username: '', name: '', photoUrl: '' });
const loading = ref(false);

const loadProfile = async () => {
    const u = localStorage.getItem('loggedUser');
    if (!u) return router.push('/auth');
    try {
        const res = await api.customer.get(u);
        if (res.ok) Object.assign(profile, await res.json());
    } catch (e) { console.error(e); }
};

const logout = () => {
    localStorage.clear();
    router.push('/auth');
};

onMounted(() => loadProfile());
</script>

<template>
    <div class="flex h-screen bg-slate-50 overflow-hidden">
        <aside class="w-72 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
            <div class="h-20 flex items-center px-8 border-b border-slate-800">
                <span class="text-lg font-bold tracking-tight">AK's Company</span>
            </div>
            <nav class="flex-1 p-4 space-y-2 mt-4">
                <router-link to="/dashboard" active-class="bg-blue-600 text-white shadow-lg" class="flex items-center px-4 py-3 rounded-xl transition-all text-slate-400 hover:bg-slate-800 hover:text-white mb-1">
                    <i class="fas fa-grid-2 w-6 text-center mr-2"></i> Dashboard
                </router-link>
                <router-link to="/dashboard/profile" active-class="bg-blue-600 text-white shadow-lg" class="flex items-center px-4 py-3 rounded-xl transition-all text-slate-400 hover:bg-slate-800 hover:text-white mb-1">
                    <i class="fas fa-user w-6 text-center mr-2"></i> Profile
                </router-link>
                <router-link to="/dashboard/addresses" active-class="bg-blue-600 text-white shadow-lg" class="flex items-center px-4 py-3 rounded-xl transition-all text-slate-400 hover:bg-slate-800 hover:text-white mb-1">
                    <i class="fas fa-map-location-dot w-6 text-center mr-2"></i> Addresses
                </router-link>
            </nav>
            <div class="p-4 border-t border-slate-800">
                <button @click="logout" class="w-full flex items-center px-4 py-3 text-red-400 hover:bg-slate-800 rounded-xl transition font-medium">
                    <i class="fas fa-sign-out-alt w-6 mr-2"></i> Sign Out
                </button>
            </div>
        </aside>

        <main class="flex-1 flex flex-col relative">
            <header class="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shadow-sm z-10">
                <h1 class="text-xl font-bold text-slate-800 capitalize">{{ $route.name }}</h1>
                <div class="flex items-center gap-3">
                     <div class="text-right hidden sm:block">
                        <div class="text-sm font-bold text-slate-700">{{ profile.name || profile.username }}</div>
                    </div>
                     <div class="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                        <img v-if="profile.photoUrl" :src="profile.photoUrl" class="w-full h-full object-cover">
                        <div v-else class="w-full h-full flex items-center justify-center"><i class="fas fa-user"></i></div>
                    </div>
                </div>
            </header>
            
            <div class="flex-1 overflow-auto p-8">
                <router-view></router-view>
            </div>
        </main>
    </div>
</template>