<script setup>
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { logout } = useAuth()

const handleLogout = async () => {
  if (confirm('Apakah kamu yakin ingin keluar?')) {
    await logout()
    router.push('/login')
  }
}
</script>

<template>
  <nav class="app-navbar">
    <div class="navbar-container">
      
      <!-- Brand / Logo -->
      <RouterLink class="brand" to="/">
        🏋️ <span class="brand-text">GymTracker</span>
      </RouterLink>

      <!-- Menu Navigasi Tengah (4 Menu) -->
      <div class="nav-links">
        <RouterLink class="nav-item" to="/">
          Home
        </RouterLink>
        <RouterLink class="nav-item" to="/exercises">
          Katalog
        </RouterLink>
        <RouterLink class="nav-item" to="/record">
          Catat
        </RouterLink>
        <RouterLink class="nav-item" to="/analytics">
          Statistik
        </RouterLink>
      </div>

      <!-- Tombol Logout di Kanan -->
      <button @click="handleLogout" class="btn-logout" title="Keluar">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
      </button>

    </div>
  </nav>
</template>

<style scoped>
.app-navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.navbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 800px;
  margin: 0 auto;
  padding: 0.65rem 0.75rem;
  gap: 0.25rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
  text-decoration: none;
  flex-shrink: 0;
}

/* Sembunyikan teks brand di layar HP agar 4 menu muat dengan lega */
@media (max-width: 540px) {
  .brand-text { display: none; }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.nav-item {
  text-decoration: none;
  color: #64748b;
  font-weight: 600;
  font-size: 0.85rem;
  padding: 0.45rem 0.6rem;
  border-radius: 8px;
  white-space: nowrap;
  transition: all 0.2s ease;
}

/* Perluas padding saat layar lebih lebar (tablet/desktop) */
@media (min-width: 540px) {
  .nav-links { gap: 0.5rem; }
  .nav-item {
    font-size: 0.9rem;
    padding: 0.5rem 0.75rem;
  }
}

.nav-item.router-link-active {
  color: #2563eb;
  background-color: #eff6ff;
}

.btn-logout {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #ef4444;
  padding: 0.45rem;
  border-radius: 8px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;
}
.btn-logout:hover {
  background-color: #fee2e2;
}
</style>