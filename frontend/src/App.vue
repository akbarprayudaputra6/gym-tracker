<script setup>
import { onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import { useAuth } from './composables/useAuth'

const route = useRoute()
const { fetchCurrentUser, token } = useAuth()

onMounted(() => {
  // Jika ada token tersimpan, ambil profil user saat aplikasi pertama kali dimuat
  if (token.value) {
    fetchCurrentUser()
  }
})
</script>

<template>
  <div class="app-wrapper">
    <!-- Navbar HANYA dirender jika rute saat ini mewajibkan login -->
    <Navbar v-if="route.meta.requiresAuth"/>
    
    <main class="main-content">
      <RouterView/>
    </main>
  </div>
</template>

<style>
/* Reset Global yang Bersih */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: #f8fafc;
  color: #0f172a;
  -webkit-font-smoothing: antialiased;
}

.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding: 1.25rem 1rem;
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
}
</style>