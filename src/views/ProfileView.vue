<script setup>
import { reactive, ref, onMounted } from 'vue';
import { api } from '../services/api';

const loading = ref(false);
const passLoading = ref(false);
const fileInput = ref(null); // Reference for hidden input

// Profile state
const profile = reactive({ username: '', name: '', email: '', photoUrl: '' });
const passChange = reactive({ old: '', new: '' });

// Load data on mount
onMounted(async () => {
    const u = localStorage.getItem('loggedUser');
    if (!u) return;
    try {
        const res = await api.customer.get(u);
        if (res.ok) {
            const data = await res.json();
            profile.username = data.username;
            profile.name = data.name;
            profile.email = data.email;
            profile.photoUrl = data.photoUrl;
        }
    } catch (e) { console.error("Failed to load profile", e); }
});

// Trigger the hidden file input
const triggerFileInput = () => {
    fileInput.value.click();
};

// Handle file selection (Preview only)
const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            profile.photoUrl = e.target.result; // Update the preview immediately
        };
        reader.readAsDataURL(file);
    }
};

// Save Name, Email AND Photo
const handleUpdateProfile = async () => {
    loading.value = true;
    try {
        const u = profile.username;
        // 1. Fetch current data to ensure we don't overwrite addresses/etc
        const getRes = await api.customer.get(u);
        const currentData = await getRes.json();
        
        // 2. Merge new changes (Name, Email, Photo)
        const updatedData = { 
            ...currentData, 
            name: profile.name, 
            email: profile.email,
            photoUrl: profile.photoUrl 
        };
        
        // 3. Send update
        const res = await api.customer.update(u, updatedData);
        if (res.ok) {
            alert("Profile updated successfully!");
            // Optional: Reload page to update the header image if you want
            // location.reload(); 
        } else {
            alert("Failed to update profile.");
        }
    } catch (e) {
        alert("Network error occurred.");
    } finally {
        loading.value = false;
    }
};

const handleUpdatePassword = async () => {
    if (!passChange.old || !passChange.new) return alert("Please fill in both password fields.");
    
    passLoading.value = true;
    try {
        const res = await api.customer.changePassword(profile.username, {
            OldPassword: passChange.old,
            NewPassword: passChange.new
        });
        
        if (res.ok) {
            alert("Password changed! Please log in again.");
            passChange.old = '';
            passChange.new = '';
        } else {
            alert("Error: " + await res.text());
        }
    } catch (e) {
        alert("Network error.");
    } finally {
        passLoading.value = false;
    }
};
</script>

<template>
    <div class="max-w-3xl mx-auto space-y-6 animate-fadeIn">
        
        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div class="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <h3 class="font-bold text-lg text-slate-800">Basic Details</h3>
                <button @click="handleUpdateProfile" :disabled="loading" class="px-4 py-2 bg-slate-900 text-white text-sm rounded-lg font-bold hover:bg-black transition flex items-center gap-2">
                    <i v-if="loading" class="fas fa-spinner fa-spin"></i>
                    <span>{{ loading ? 'Saving...' : 'Save Changes' }}</span>
                </button>
            </div>
            
            <div class="flex items-center gap-6 mb-8">
                <div class="relative w-24 h-24 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden shrink-0">
                    <img v-if="profile.photoUrl" :src="profile.photoUrl" class="w-full h-full object-cover">
                    <div v-else class="w-full h-full flex items-center justify-center text-slate-300 text-3xl">
                        <i class="fas fa-user"></i>
                    </div>
                </div>
                <div>
                    <h4 class="font-bold text-slate-700 text-sm mb-1">Profile Photo</h4>
                    <p class="text-xs text-slate-500 mb-3">Supports JPG, PNG (Max 5MB)</p>
                    <button @click="triggerFileInput" class="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition">
                        Change Photo
                    </button>
                    <input type="file" ref="fileInput" @change="handleFileChange" class="hidden" accept="image/*">
                </div>
            </div>

            <div class="grid gap-6">
                <div>
                    <label class="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Username (Read Only)</label>
                    <input v-model="profile.username" readonly class="w-full mt-2 p-4 bg-slate-100 text-slate-500 border border-slate-200 rounded-xl cursor-not-allowed">
                </div>
                <div>
                    <label class="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                    <input v-model="profile.name" placeholder="Enter full name" class="w-full mt-2 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition">
                </div>
                <div>
                    <label class="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                    <input v-model="profile.email" placeholder="Enter email address" class="w-full mt-2 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition">
                </div>
            </div>
        </div>

        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div class="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <h3 class="font-bold text-lg text-slate-800 flex items-center">
                    <i class="fas fa-shield-alt mr-2 text-blue-500"></i> Security
                </h3>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label class="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Current Password</label>
                    <input v-model="passChange.old" type="password" placeholder="••••••" class="w-full mt-2 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition">
                </div>
                <div>
                    <label class="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">New Password</label>
                    <input v-model="passChange.new" type="password" placeholder="••••••" class="w-full mt-2 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition">
                </div>
            </div>
            
            <div class="flex justify-end items-center mt-6">
                 <button @click="handleUpdatePassword" :disabled="passLoading" class="px-6 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition text-sm flex items-center gap-2">
                    <i v-if="passLoading" class="fas fa-spinner fa-spin"></i>
                    Update Password
                 </button>
            </div>
        </div>
    </div>
</template>