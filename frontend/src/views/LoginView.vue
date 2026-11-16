<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login, validationErrors, isLoading } = useAuth()

const form = reactive({
  email: '',
  password: ''
})

const handleLogin = async () => {
  const success = await login(form)
  if (success) {
    // Redirect ke halaman dashboard/home setelah login berhasil
    router.push('/')
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Gym Tracker Login</h2>
      
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>Email</label>
          <input 
            v-model="form.email" 
            type="email" 
            placeholder="admin@example.com"
            required 
          />
          <span v-if="validationErrors.email" class="error">
            {{ validationErrors.email[0] }}
          </span>
        </div>

        <div class="form-group">
          <label>Password</label>
          <input 
            v-model="form.password" 
            type="password" 
            placeholder="••••••••"
            required 
          />
          <span v-if="validationErrors.password" class="error">
            {{ validationErrors.password[0] }}
          </span>
        </div>

        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Loading...' : 'Login' }}
        </button>
      </form>
      <p class="switch-auth">
  Belum punya akun? <RouterLink to="/register">Daftar sekarang</RouterLink>
</p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}
.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}
.form-group {
  margin-bottom: 1.25rem;
  display: flex;
  flex-direction: column;
}
.form-group label {
  font-weight: bold;
  margin-bottom: 0.4rem;
}
.form-group input {
  padding: 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
}
.error {
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 0.3rem;
}
button {
  width: 100%;
  padding: 0.75rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
}
</style>