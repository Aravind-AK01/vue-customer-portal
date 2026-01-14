<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../services/api';

const loading = ref(false);
const saving = ref(false);
const username = ref('');
const addresses = ref([]);
const fullProfile = ref({}); 

onMounted(async () => {
    const u = localStorage.getItem('loggedUser');
    if (!u) return;
    username.value = u;
    loading.value = true;
    try {
        const res = await api.customer.get(u);
        if (res.ok) {
            const data = await res.json();
            fullProfile.value = data;
            addresses.value = data.addresses || [];
        }
    } catch (e) { console.error(e); } finally { loading.value = false; }
});

const addAddress = () => { addresses.value.push({ type: 'Home', street: '', city: '' }); };
const removeAddress = (index) => { addresses.value.splice(index, 1); };

const saveAddresses = async () => {
    saving.value = true;
    try {
        const payload = { ...fullProfile.value, addresses: addresses.value };
        const res = await api.customer.update(username.value, payload);
        if (res.ok) { alert("Addresses saved successfully!"); fullProfile.value = payload; }
        else { alert("Failed to save addresses."); }
    } catch (e) { alert("Network error."); } finally { saving.value = false; }
};
</script>

<template>
    <div class="max-w-4xl mx-auto space-y-4 animate-fadeIn">
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-bold text-slate-800">Manage Addresses</h2>
            <button @click="saveAddresses" :disabled="saving" class="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition flex items-center gap-2">
                <i v-if="saving" class="fas fa-spinner fa-spin"></i><span>{{ saving ? 'Saving Changes...' : 'Save All Changes' }}</span>
            </button>
        </div>

        <div v-if="!loading && addresses.length === 0" class="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-300">
            <div class="text-slate-300 text-5xl mb-4"><i class="fas fa-map-marker-alt"></i></div>
            <p class="text-slate-500 font-medium text-lg">No addresses saved yet.</p>
            <p class="text-slate-400 text-sm mb-6">Add a home or work address for better delivery.</p>
            <button @click="addAddress" class="px-6 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition">Add your first address</button>
        </div>

        <div v-else class="space-y-4">
            <div v-for="(addr, i) in addresses" :key="i" class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-start md:items-center group hover:border-blue-300 transition duration-300">
                <div class="p-4 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition"><i class="fas fa-home text-xl"></i></div>
                <div class="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                    <div class="relative group/input"><label class="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Type</label><input v-model="addr.type" placeholder="e.g. Home" class="w-full font-bold text-slate-800 border-b border-slate-200 focus:border-blue-500 outline-none py-1 transition bg-transparent"></div>
                    <div class="relative group/input"><label class="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Street</label><input v-model="addr.street" placeholder="Street Address" class="w-full text-slate-600 border-b border-slate-200 focus:border-blue-500 outline-none py-1 transition bg-transparent"></div>
                    <div class="relative group/input"><label class="text-[10px] uppercase font-bold text-slate-400 mb-1 block">City</label><input v-model="addr.city" placeholder="City" class="w-full text-slate-600 border-b border-slate-200 focus:border-blue-500 outline-none py-1 transition bg-transparent"></div>
                </div>
                <button @click="removeAddress(i)" class="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-red-500 rounded-xl transition ml-2" title="Remove Address"><i class="fas fa-trash-alt"></i></button>
            </div>
            <button @click="addAddress" class="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 hover:border-blue-300 hover:text-blue-600 transition flex items-center justify-center gap-2"><i class="fas fa-plus-circle"></i> Add Another Address</button>
        </div>
    </div>
</template>