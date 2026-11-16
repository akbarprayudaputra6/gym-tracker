<script setup>
import { onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWorkoutSession } from '../composables/useWorkoutSession'

const route = useRoute()
const router = useRouter()
const { currentSession, isLoading, fetchSessionById, deleteSession } = useWorkoutSession()

const sessionId = route.params.id

onMounted(() => {
  fetchSessionById(sessionId)
})

// Mengelompokkan array sets berdasarkan exercise_name agar rapi dibaca
const groupedExercises = computed(() => {
  if (!currentSession.value || !currentSession.value.sets) return {}
  
  return currentSession.value.sets.reduce((groups, set) => {
    const name = set.exercise_name || 'Latihan Tanpa Nama'
    if (!groups[name]) {
      groups[name] = []
    }
    groups[name].push(set)
    return groups
  }, {})
})

// Hitung total volume angkatan (kg x reps) dalam satu sesi
const totalVolume = computed(() => {
  if (!currentSession.value || !currentSession.value.sets) return 0
  return currentSession.value.sets.reduce((total, set) => {
    if (set.weight_kg && set.reps) {
      return total + (Number(set.weight_kg) * Number(set.reps))
    }
    return total
  }, 0)
})

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateString))
}

const handleDelete = async () => {
  if (confirm('Hapus permanen sesi latihan ini?')) {
    const success = await deleteSession(sessionId)
    if (success) {
      router.push('/')
    }
  }
}
</script>

<template>
  <div class="detail-container">
    <!-- Top Action Bar -->
    <div class="top-nav">
      <button @click="router.back()" class="btn-back">
        ← Kembali
      </button>
      <button v-if="currentSession" @click="handleDelete" class="btn-delete">
        Hapus Sesi
      </button>
    </div>

    <div v-if="isLoading" class="loading-state">
      Memuat rincian sesi...
    </div>

    <div v-else-if="!currentSession" class="empty-state card">
      <h3>Data tidak ditemukan</h3>
      <p>Sesi latihan mungkin sudah dihapus atau ID tidak valid.</p>
    </div>

    <div v-else class="content">
      <!-- Header Informasi Sesi -->
      <div class="card header-card">
        <span class="badge-day">{{ currentSession.day_type || 'Workout Session' }}</span>
        <h1>{{ formatDate(currentSession.date) }}</h1>
        
        <div v-if="currentSession.notes" class="notes-box">
          "{{ currentSession.notes }}"
        </div>

        <!-- Ringkasan Statistik Sesi -->
        <div class="summary-grid">
          <div class="summary-item">
            <span class="label">Total Set</span>
            <span class="value">{{ currentSession.sets.length }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Total Volume</span>
            <span class="value">{{ totalVolume.toLocaleString('id-ID') }} kg</span>
          </div>
        </div>
      </div>

      <!-- Rincian Latihan (Dikelompokkan per Exercise) -->
      <h2 class="section-title">Rincian Gerakan</h2>
      
      <div 
        v-for="(sets, exerciseName) in groupedExercises" 
        :key="exerciseName" 
        class="card exercise-group-card"
      >
        <h3 class="exercise-title">{{ exerciseName }}</h3>
        
        <table class="sets-table">
          <thead>
            <tr>
              <th>Set</th>
              <th class="text-right">Performa</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="set in sets" :key="set.id">
              <td>
                <span class="set-pill">{{ set.set_number }}</span>
              </td>
              <td class="text-right metric-text">
                <span v-if="set.weight_kg !== null">
                  <strong>{{ set.weight_kg }} kg</strong> × {{ set.reps }} reps
                </span>
                <span v-else-if="set.reps !== null">
                  <strong>{{ set.reps }}</strong> reps
                </span>
                <span v-else-if="set.duration_seconds !== null">
                  <strong>{{ set.duration_seconds }}</strong> detik
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-container {
  max-width: 600px;
  margin: 0 auto;
  padding-bottom: 3rem;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}

.btn-back {
  background: none;
  border: none;
  color: #475569;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  padding: 0.5rem 0;
}
.btn-back:hover { color: #0f172a; }

.btn-delete {
  background-color: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 0.5rem 0.9rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
}

.card {
  background: white;
  padding: 1.25rem;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #f1f5f9;
  margin-bottom: 1.25rem;
}

.badge-day {
  display: inline-block;
  background: #eff6ff;
  color: #2563eb;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.header-card h1 {
  margin: 0 0 1rem 0;
  font-size: 1.35rem;
  color: #0f172a;
  line-height: 1.4;
}

.notes-box {
  background: #f8fafc;
  padding: 0.75rem 1rem;
  border-left: 3px solid #cbd5e1;
  border-radius: 6px;
  color: #475569;
  font-style: italic;
  font-size: 0.9rem;
  margin-bottom: 1.25rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid #f1f5f9;
}

.summary-item {
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  padding: 0.75rem;
  border-radius: 10px;
}

.summary-item .label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
}

.summary-item .value {
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
  margin-top: 0.2rem;
}

.section-title {
  font-size: 1.1rem;
  color: #1e293b;
  margin: 1.5rem 0 0.75rem 0;
}

.exercise-title {
  margin: 0 0 0.75rem 0;
  font-size: 1.05rem;
  color: #0f172a;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.sets-table {
  width: 100%;
  border-collapse: collapse;
}

.sets-table th {
  font-size: 0.75rem;
  color: #94a3b8;
  text-transform: uppercase;
  text-align: left;
  padding-bottom: 0.5rem;
}

.sets-table td {
  padding: 0.6rem 0;
  border-bottom: 1px dashed #e2e8f0;
}

.sets-table tr:last-child td {
  border-bottom: none;
}

.set-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: #f1f5f9;
  color: #475569;
  font-weight: 700;
  font-size: 0.8rem;
  border-radius: 6px;
}

.text-right {
  text-align: right;
}

.metric-text {
  font-size: 0.95rem;
  color: #334155;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 2.5rem 1rem;
  color: #64748b;
}
</style>