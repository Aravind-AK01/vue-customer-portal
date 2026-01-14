<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';

const router = useRouter();
const authMode = ref('login');
const loading = ref(false);
const errorMessage = ref('');
const loginAttempts = ref(0);

const form = reactive({ username: '', password: '' });
const resetForm = reactive({ username: '', otp: '', newPass: '', confirmPass: '' });
const resetUserEmail = ref('');

const authTitle = computed(() => {
    if (authMode.value === 'signup') return 'Create Account';
    if (authMode.value.includes('forgot')) return 'Reset Password';
    return 'Welcome Back';
});

const authSubtitle = computed(() => {
    if (authMode.value === 'signup') return 'Join AK\'s Company today';
    if (authMode.value.includes('forgot')) return 'Secure account recovery';
    return 'Sign in to access the portal';
});

const maskedEmail = computed(() => {
    const email = resetUserEmail.value;
    if (!email || !email.includes('@')) return email || 'No Email Found';
    const [name, domain] = email.split('@');
    if (name.length <= 3) return `${name.substring(0,1)}***@${domain}`;
    return `${name.substring(0, 2)}***${name.substring(name.length - 1)}@${domain}`;
});

const switchMode = (mode) => {
    authMode.value = mode; errorMessage.value = '';
    form.username = ''; form.password = '';
    resetForm.username = ''; resetForm.otp = ''; resetForm.newPass = ''; resetForm.confirmPass = '';
    if(mode === 'login') loginAttempts.value = 0;
};

const handleBack = () => {
    if (authMode.value === 'signup') switchMode('login');
    else if (authMode.value === 'forgot_user') switchMode('login');
    else if (authMode.value === 'forgot_otp') switchMode('forgot_user');
    else if (authMode.value === 'forgot_reset') switchMode('login');
};

const handleLogin = async () => {
    loading.value = true; errorMessage.value = "";
    try {
        const res = await api.auth.login(form);
        if(res.ok) {
            const data = await res.json();
            localStorage.setItem('jwt', data.token);
            localStorage.setItem('loggedUser', form.username);
            router.push('/dashboard');
        } else {
            loginAttempts.value++;
            errorMessage.value = loginAttempts.value >= 3 ? "Locked. Reset Password." : "Invalid Credentials";
        }
    } catch(e) { errorMessage.value = "Network Error"; }
    finally { loading.value = false; }
};

const handleSignUp = async () => {
    if(!form.username || !form.password) { errorMessage.value = "All fields required"; return; }
    loading.value = true; errorMessage.value = "";
    try {
        const res = await api.auth.signup(form);
        if(res.ok) { alert("Account created!"); switchMode('login'); }
        else if(res.status === 409) errorMessage.value = "Username already exists.";
        else errorMessage.value = "Registration Failed";
    } catch(e) { errorMessage.value = "Network Error"; }
    finally { loading.value = false; }
};

const handleForgotCheckUser = async () => {
    loading.value = true; errorMessage.value = "";
    try {
        const res = await api.auth.checkUser(resetForm.username);
        if(res.ok) {
            const data = await res.json();
            resetUserEmail.value = data.email;
            authMode.value = 'forgot_otp';
        } else errorMessage.value = "User not found";
    } catch(e) { errorMessage.value = "Network Error"; }
    finally { loading.value = false; }
};

const handleForgotVerifyOTP = () => {
    if(resetForm.otp === '1234') authMode.value = 'forgot_reset';
    else errorMessage.value = "Invalid OTP";
};

const handleForgotReset = async () => {
    if(resetForm.newPass !== resetForm.confirmPass) { errorMessage.value = "Mismatch"; return; }
    loading.value = true;
    try {
        const res = await api.auth.resetPassword({ username: resetForm.username, newPassword: resetForm.newPass });
        if(res.ok) { alert("Reset Success!"); switchMode('login'); }
        else errorMessage.value = await res.text();
    } catch(e) { errorMessage.value = "Network Error"; }
    finally { loading.value = false; }
};
</script>

<template>
    <div class="fixed inset-0 bg-slate-50 z-50 flex items-center justify-center">
        <div class="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            
            <button v-if="authMode !== 'login'" @click="handleBack" class="absolute left-6 top-6 text-slate-400 hover:text-slate-800 transition font-semibold text-sm flex items-center group">
                <i class="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i> Back
            </button>

            <div class="text-center mb-8 mt-4">
                <div class="flex justify-center mb-4">
                    <div class="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-lg">AK</div>
                </div>
                <h2 class="text-2xl font-bold text-slate-900">{{ authTitle }}</h2>
                <p class="text-slate-500 mt-2 text-sm">{{ authSubtitle }}</p>
            </div>
            
            <div v-if="errorMessage" class="mb-6 bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg text-sm font-medium flex items-center justify-center animate-fadeIn">
                <i class="fas fa-exclamation-circle mr-2"></i> {{ errorMessage }}
            </div>

            <div v-if="authMode === 'login'" class="space-y-5 animate-fadeIn">
                <div class="space-y-4">
                    <div class="relative group">
                        <i class="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"></i>
                        <input v-model="form.username" placeholder="Username" class="w-full py-3.5 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition font-medium">
                    </div>
                    <div class="relative group">
                        <i class="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"></i>
                        <input v-model="form.password" type="password" placeholder="Password" class="w-full py-3.5 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition font-medium">
                    </div>
                </div>
                
                <button @click="handleLogin" :disabled="loginAttempts >= 3" :class="loginAttempts >= 3 ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-black shadow-lg shadow-slate-200'" class="w-full text-white py-3.5 rounded-xl font-bold transform transition active:scale-[0.98]">
                    <i v-if="loading" class="fas fa-circle-notch fa-spin mr-2"></i>
                    {{ loginAttempts >= 3 ? 'Account Locked' : 'Sign In' }}
                </button>

                <div class="flex justify-between items-center text-sm font-medium pt-2">
                    <a @click="switchMode('signup')" class="text-blue-600 hover:text-blue-800 cursor-pointer">Create Account</a>
                    <a @click="switchMode('forgot_user')" class="text-slate-500 hover:text-slate-700 cursor-pointer">Forgot Password?</a>
                </div>
            </div>

            <div v-if="authMode === 'signup'" class="space-y-5 animate-fadeIn">
                <div class="space-y-4">
                    <div class="relative group"><i class="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"></i><input v-model="form.username" placeholder="Choose Username" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition"></div>
                    <div class="relative group"><i class="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"></i><input v-model="form.password" type="password" placeholder="Create Password" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition"></div>
                </div>
                <button @click="handleSignUp" class="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100">Create Account</button>
            </div>

            <div v-if="authMode === 'forgot_user'" class="space-y-5 animate-fadeIn">
                <div class="relative group"><i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition"></i><input v-model="resetForm.username" placeholder="Enter Username" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition"></div>
                <button @click="handleForgotCheckUser" class="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-black">Find Account</button>
            </div>
            
            <div v-if="authMode === 'forgot_otp'" class="space-y-5 animate-fadeIn text-center">
                <div class="bg-green-50 border border-green-100 text-green-700 p-4 rounded-xl text-sm font-medium">OTP sent to: <span class="font-bold block text-lg mt-1 text-slate-800">{{ maskedEmail }}</span></div>
                <div class="relative"><i class="fas fa-key absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i><input v-model="resetForm.otp" placeholder="1234" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 text-center text-lg tracking-widest font-mono"></div>
                <button @click="handleForgotVerifyOTP" class="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700">Verify OTP</button>
            </div>

            <div v-if="authMode === 'forgot_reset'" class="space-y-5 animate-fadeIn">
                <div class="relative"><i class="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i><input v-model="resetForm.newPass" type="password" placeholder="New Password" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500"></div>
                <div class="relative"><i class="fas fa-check-circle absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i><input v-model="resetForm.confirmPass" type="password" placeholder="Confirm Password" class="w-full py-3.5 pl-12 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500"></div>
                <button @click="handleForgotReset" class="w-full bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-100">Reset Password</button>
            </div>
        </div>
    </div>
</template>