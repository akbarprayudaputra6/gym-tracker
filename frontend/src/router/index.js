import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // --- Public Routes (Hanya untuk yang belum login) ---
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true }
    },

    // --- Protected Routes (Wajib Login) ---
    {
      path: '/',
      name: 'home',
      // Sementara arahkan ke halaman Home/Dashboard
      component: () => import('../views/HomeView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/exercises',
      name: 'exercises',
      component: () => import('../views/ExerciseView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/record/:id',
      name: 'record-session-by-user-id',
      component: () => import('../views/CreateSessionView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/record',
      name: 'record-session',
      component: () => import('../views/CreateSessionView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/analytics',
      name: 'analytics',
      component: () => import('../views/AnalyticsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/sessions/:id',
      name: 'session-detail',
      component: () => import('../views/SessionDetailView.vue'),
      meta: { requiresAuth: true }
    }
  ],
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('gym_auth_token')

  // Jika halaman butuh login & tidak ada token -> lemparkan ke /login
  if (to.meta.requiresAuth && !token) {
    return next({ name: 'login' })
  }

  // Jika sudah login tapi mencoba buka /login atau /register -> lempar ke Home
  if (to.meta.guestOnly && token) {
    return next({ name: 'home' })
  }

  next()
})

export default router
