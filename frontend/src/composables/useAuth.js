import { ref } from 'vue'
import api from '../api/axios'

const user = ref(null)
const token = ref(localStorage.getItem('gym_auth_token') || null)
const validationErrors = ref({})
const isLoading = ref(false)

export function useAuth() {
  const login = async (credentials) => {
    isLoading.value = true
    validationErrors.value = {}
    
    try {
      // POST /login sesuai skema LoginRequest
      const response = await api.post('/login', credentials)
      
      token.value = response.data.token
      user.value = response.data.user
      localStorage.setItem('gym_auth_token', token.value)
      
      return true
    } catch (err) {
      if (err.response && err.response.status === 422) {
        // Tangkap response ValidationException dari Laravel
        validationErrors.value = err.response.data.errors
      }
      return false
    } finally {
      isLoading.value = false
    }
  }

  const register = async (userData) => {
    isLoading.value = true
    validationErrors.value = {}
    
    try {
      // POST /register (mengirim name, email, password, password_confirmation)
      const response = await api.post('/register', userData)
      
      token.value = response.data.token
      user.value = response.data.user
      localStorage.setItem('gym_auth_token', token.value)
      
      return true
    } catch (err) {
      if (err.response && err.response.status === 422) {
        // Tangkap pesan error validasi spesifik field
        validationErrors.value = err.response.data.errors
      }
      return false
    } finally {
      isLoading.value = false
    }
  }

  const fetchCurrentUser = async () => {
    if (!token.value) return
    try {
      const response = await api.get('/me') // GET /me
      user.value = response.data.data
    } catch (err) {
      logout()
    }
  }

  const logout = async () => {
    try {
      await api.post('/logout') // POST /logout
    } catch (err) {
      // Abaikan jika token kadaluarsa
    } finally {
      token.value = null
      user.value = null
      localStorage.removeItem('gym_auth_token')
    }
  }

  return {
    user,
    token,
    validationErrors,
    isLoading,
    login,
    fetchCurrentUser,
    register,
    logout
  }
}