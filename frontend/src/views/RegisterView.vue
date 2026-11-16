<script setup>
import { reactive } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { register, validationErrors, isLoading } = useAuth()

// Dynamic reactive form sesuai skema RegisterRequest[cite: 1]
const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
})

const handleRegister = async () => {
  const success = await register(form)
  if (success) {
    // Redirect langsung ke Dashboard setelah akun berhasil dibuat & auto-login
    router.push('/')
  }
}
</script>

<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2>Daftar Akun Baru</h2>
      
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>Nama Lengkap</label>
          <input 
            v-model="form.name" 
            type="text" 
            placeholder="John Doe"
            required 
          />
          <span v-if="validationErrors.name" class="error">
            {{ validationErrors.name[0] }}
          </span>
        </div>

        <div class="form-group">
          <label>Email</label>
          <input 
            v-model="form.email" 
            type="email" 
            placeholder="user@example.com"
            required 
          />
          <span v-if="validationErrors.email" class="error">
            {{ validationErrors.email[0] }}
          </span>
        </div>

        <div class="form-group">
          <label>Password (Min. 8 Karakter)</label>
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

        <div class="form-group">
          <label>Konfirmasi Password</label>
          <input 
            v-model="form.password_confirmation" 
            type="password" 
            placeholder="••••••••"
            required 
          />
          <span v-if="validationErrors.password_confirmation" class="error">
            {{ validationErrors.password_confirmation[0] }}
          </span>
        </div>

        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Mendaftarkan...' : 'Daftar' }}
        </button>
      </form>

      <p class="switch-auth">
        Sudah punya akun? <RouterLink to="/login">Login di sini</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 85vh;
}
.auth-card {
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  /* background-color: ; */
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}
.form-group {
  margin-bottom: 1.1rem;
  display: flex;
  flex-direction: column;
}
.form-group label {
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
}
.form-group input {
  padding: 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
}
.error {
  color: #ef4444;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}
button {
  width: 100%;
  padding: 0.75rem;
  background-color: #10b981;
  color: white;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  margin-top: 0.5rem;
}
button:disabled {
  opacity: 0.6;
}
.switch-auth {
  text-align: center;
  margin-top: 1.25rem;
  font-size: 0.875rem;
  color: #64748b;
}
.switch-auth a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 600;
}
</style>