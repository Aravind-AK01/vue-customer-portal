import { createRouter, createWebHistory } from 'vue-router';
import AuthView from '../views/AuthView.vue';
import DashboardLayout from '../layouts/DashboardLayout.vue';
import DashboardHome from '../views/DashboardHome.vue';
import ProfileView from '../views/ProfileView.vue';
import AddressView from '../views/AddressView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/auth', name: 'Login', component: AuthView },
    { path: '/', redirect: '/dashboard' },
    {
      path: '/dashboard',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'Overview', component: DashboardHome },
        { path: 'profile', name: 'Personal Info', component: ProfileView },
        { path: 'addresses', name: 'Address Book', component: AddressView },
      ]
    }
  ]
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('jwt');
  if (to.meta.requiresAuth && !token) next('/auth');
  else next();
});

export default router;