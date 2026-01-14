<script setup>
import { ref, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';

const router = useRouter();
const profile = reactive({ username: '', name: '', email: '', addresses: [] });
const loading = ref(true);

onMounted(async () => {
    const u = localStorage.getItem('loggedUser');
    if (!u) return;
    try {
        const res = await api.customer.get(u);
        if (res.ok) Object.assign(profile, await res.json());
    } catch (e) {
        console.error(e);
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <div class="max-w-5xl mx-auto animate-fadeIn">
        <div class="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-xl mb-8 relative overflow-hidden">
            <div class="absolute top-0 right-0 p-8 opacity-10"><i class="fas fa-building text-9xl"></i></div>
            <h2 class="text-3xl font-bold mb-2">Welcome back, {{ profile.name || profile.username }}!</h2>
            <p class="text-slate-300">Manage your profile, addresses, and account security from one place.</p>
        </div>

        <div v-if="loading" class="text-center py-10 text-slate-400">
            <i class="fas fa-spinner fa-spin text-2xl"></i>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
                <div class="flex justify-between items-start mb-4">
                    <div class="p-3 bg-blue-50 text-blue-600 rounded-xl"><i class="fas fa-user-circle text-2xl"></i></div>
                    <span class="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">Active</span>
                </div>
                <h3 class="text-lg font-bold text-slate-800">Personal Info</h3>
                <div class="mt-4 space-y-2 text-sm text-slate-500">
                    <div class="flex justify-between border-b border-slate-50 pb-2">
                        <span>Username:</span> <span class="font-medium text-slate-700">{{ profile.username }}</span>
                    </div>
                    <div class="flex justify-between border-b border-slate-50 pb-2">
                        <span>Full Name:</span> <span class="font-medium text-slate-700">{{ profile.name || '--' }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span>Email:</span> <span class="font-medium text-slate-700">{{ profile.email || '--' }}</span>
                    </div>
                </div>
                <button @click="router.push('/dashboard/profile')" 
                    class="w-full mt-6 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-bold transition text-sm
                           hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
                    Edit Details
                </button>
            </div>

            <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
                <div class="flex justify-between items-start mb-4">
                    <div class="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><i class="fas fa-map-marked-alt text-2xl"></i></div>
                    <span class="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">{{ profile.addresses?.length || 0 }} Saved</span>
                </div>
                <h3 class="text-lg font-bold text-slate-800">Address Book</h3>
                <div class="mt-4 h-24 overflow-hidden relative">
                    <div v-if="profile.addresses && profile.addresses.length > 0">
                        <div class="text-sm text-slate-600 font-medium mb-1">{{ profile.addresses[0].type }} Address</div>
                        <div class="text-slate-500 text-sm truncate">{{ profile.addresses[0].street }}</div>
                        <div class="text-slate-500 text-sm">{{ profile.addresses[0].city }}</div>
                    </div>
                    <div v-else class="flex flex-col items-center justify-center h-full text-slate-400 text-sm italic border-2 border-dashed border-slate-100 rounded-lg">
                        No addresses saved yet.
                    </div>
                </div>
                <button @click="router.push('/dashboard/addresses')" 
                    class="w-full mt-6 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-bold transition text-sm
                           hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200">
                    Manage Addresses
                </button>
            </div>
        </div>
    </div>
</template>