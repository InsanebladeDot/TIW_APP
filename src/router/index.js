import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/dashboard',
      component: () => import('@/layouts/DashboardLayout.vue'),
      redirect: { name: 'dashboard-profile' },
      children: [
        {
          path: 'profile',
          name: 'dashboard-profile',
          meta: { menuId: 'profile' },
          component: () => import('@/views/dashboard/PersonalProfileView.vue'),
        },
        {
          path: 'preferences',
          name: 'dashboard-preferences',
          meta: { menuId: 'preferences' },
          component: () => import('@/views/dashboard/PreferencesView.vue'),
        },
        {
          path: 'devices',
          name: 'dashboard-devices',
          meta: { menuId: 'devices' },
          component: () => import('@/views/dashboard/DevicesControlView.vue'),
        },
      ],
    },
  ],
})

export default router
