import { ref } from 'vue'
import api from '../api/axios'

export function useAnalytics() {
  const progressData = ref(null)
  const isLoading = ref(false)

  // GET /exercises/{exerciseId}/progress[cite: 1]
  const fetchExerciseProgress = async (exerciseId, startDate = null, endDate = null) => {
    if (!exerciseId) return
    isLoading.value = true
    
    try {
      const params = {}
      if (startDate) params.start_date = startDate
      if (endDate) params.end_date = endDate

      const response = await api.get(`/exercises/${exerciseId}/progress`, { params })
      progressData.value = response.data // Berisi objek { exercise, data: [WorkoutSet] }
    } catch (err) {
      console.error('Gagal mengambil data progress:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    progressData,
    isLoading,
    fetchExerciseProgress
  }
}