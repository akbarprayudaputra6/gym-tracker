<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useExercise } from '../composables/useExercise'
import { useAnalytics } from '../composables/useAnalytics'

import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const { exercises, fetchExercises } = useExercise()
const { progressData, isLoading, fetchExerciseProgress } = useAnalytics()

const selectedExerciseId = ref('')
// Toggle metrik grafik: 'max_weight' atau 'total_volume'
const activeMetric = ref('max_weight')

onMounted(async () => {
  await fetchExercises()
  if (exercises.value.length > 0) {
    selectedExerciseId.value = exercises.value[0].id
  }
})

watch(selectedExerciseId, (newId) => {
  if (newId) {
    fetchExerciseProgress(newId)
  }
})

// Format tanggal YYYY-MM-DD ke format pendek Indonesia (cth: 15 Nov)
const formatShortDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

// Format tanggal lengkap untuk daftar riwayat di bawah grafik
const formatFullDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

// Urutkan data secara kronologis dari tanggal terlama ke terbaru
const sortedProgressList = computed(() => {
  const list = progressData.value?.data || []
  return [...list].sort((a, b) => new Date(a.date) - new Date(b.date))
})

// Data untuk Chart.js
const chartData = computed(() => {
  const list = sortedProgressList.value
  const isMaxWeight = activeMetric.value === 'max_weight'

  return {
    labels: list.map(item => formatShortDate(item.date)),
    datasets: [
      {
        label: isMaxWeight ? 'Beban Maksimal (Kg)' : 'Total Volume (Kg)',
        data: list.map(item => Number(isMaxWeight ? item.max_weight : item.total_volume) || 0),
        borderColor: isMaxWeight ? '#3b82f6' : '#10b981',
        backgroundColor: isMaxWeight ? 'rgba(59, 130, 246, 0.12)' : 'rgba(16, 185, 129, 0.12)',
        borderWidth: 2.5,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: isMaxWeight ? '#3b82f6' : '#10b981',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.35,
        fill: true
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: '#0f172a',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (context) => `${context.dataset.label}: ${context.parsed.y} kg`
      }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: '#64748b' }
    },
    y: {
      beginAtZero: true,
      grid: { color: '#f1f5f9' },
      ticks: { font: { size: 11 }, color: '#64748b' }
    }
  }
}

// Rekor Tertinggi (Personal Record) berdasarkan data max_weight & total_volume
const records = computed(() => {
  const list = progressData.value?.data || []
  if (list.length === 0) return { maxWeight: 0, maxVolume: 0 }

  return {
    maxWeight: Math.max(...list.map(i => Number(i.max_weight) || 0)),
    maxVolume: Math.max(...list.map(i => Number(i.total_volume) || 0))
  }
})
</script>

<template>
  <div class="analytics-container">
    <div class="page-header">
      <h2>Statistik & Progress</h2>
      <p class="subtitle">Pantau perkembangan beban maksimal dan total volume</p>
    </div>

    <!-- Pilihan Latihan -->
    <div class="card selector-card">
      <label>Pilih Gerakan Latihan</label>
      <select v-model="selectedExerciseId" class="exercise-select">
        <option value="" disabled>-- Pilih Latihan --</option>
        <option v-for="ex in exercises" :key="ex.id" :value="ex.id">
          {{ ex.name }} ({{ ex.category }})
        </option>
      </select>
    </div>

    <!-- Area Grafik & Riwayat -->
    <div class="card result-card">
      <div v-if="isLoading" class="loading-state">
        Memuat data statistik...
      </div>

      <div v-else-if="!selectedExerciseId" class="empty-state">
        Silakan pilih latihan di atas terlebih dahulu.
      </div>

      <div v-else-if="progressData">
        <div class="exercise-title-badge">
          <h3>{{ progressData.exercise.name }}</h3>
          <span class="badge">{{ progressData.exercise.category }}</span>
        </div>

        <div v-if="progressData.data.length === 0" class="no-data">
          Belum ada catatan riwayat untuk latihan ini. Yuk mulai catat latihanmu!
        </div>

        <div v-else>
          <!-- Kartu Ringkasan Rekor (PR) -->
          <div class="pr-grid">
            <div class="pr-box">
              <span class="pr-label">🏆 Max Weight</span>
              <span class="pr-val">{{ records.maxWeight }} kg</span>
            </div>
            <div class="pr-box">
              <span class="pr-label">🔥 Max Volume</span>
              <span class="pr-val">{{ records.maxVolume }} kg</span>
            </div>
          </div>

          <!-- Switcher Metrik Grafik -->
          <div class="metric-tabs">
            <button 
              type="button"
              :class="['tab-btn', { active: activeMetric === 'max_weight' }]"
              @click="activeMetric = 'max_weight'"
            >
              Max Weight (Kg)
            </button>
            <button 
              type="button"
              :class="['tab-btn', { active: activeMetric === 'total_volume' }]"
              @click="activeMetric = 'total_volume'"
            >
              Total Volume (Kg)
            </button>
          </div>

          <!-- Wadah Grafik Visual Chart.js -->
          <div class="chart-wrapper">
            <Line :data="chartData" :options="chartOptions" />
          </div>

          <!-- Daftar Riwayat Harian (Terbaru di atas) -->
          <h4 class="history-subtitle">Riwayat Per Sesi</h4>
          <div class="progress-list">
            <div 
              v-for="(item, index) in [...sortedProgressList].reverse()" 
              :key="index" 
              class="progress-item"
            >
              <div class="set-meta">
                <span class="date">{{ formatFullDate(item.date) }}</span>
                <span class="volume-tag">Volume: {{ Number(item.total_volume) }} kg</span>
              </div>
              <div class="set-value">
                <span class="max-label">Max</span>
                <strong>{{ Number(item.max_weight) }} kg</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.analytics-container {
  max-width: 600px;
  margin: 0 auto;
  padding-bottom: 3rem;
}
.page-header {
  margin-bottom: 1.5rem;
}
.page-header h2 {
  margin: 0 0 0.25rem 0;
  font-size: 1.75rem;
  color: #0f172a;
}
.subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
}
.card {
  background: white;
  padding: 1.25rem;
  border-radius: 14px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.25rem;
  border: 1px solid #f1f5f9;
}
.selector-card label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.5rem;
}
.exercise-select {
  width: 100%;
  padding: 0.85rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  background-color: #f8fafc;
}
.exercise-title-badge {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #f1f5f9;
}
.exercise-title-badge h3 {
  margin: 0;
  color: #0f172a;
}
.badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

/* PR Summary Grid */
.pr-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}
.pr-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
}
.pr-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
}
.pr-val {
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
  margin-top: 0.2rem;
}

/* Switcher Tabs */
.metric-tabs {
  display: flex;
  background: #f1f5f9;
  padding: 0.25rem;
  border-radius: 10px;
  margin-bottom: 1rem;
}
.tab-btn {
  flex: 1;
  padding: 0.5rem;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}
.tab-btn.active {
  background: white;
  color: #0f172a;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-wrapper {
  position: relative;
  height: 230px;
  width: 100%;
  margin-bottom: 1.75rem;
}
.history-subtitle {
  font-size: 0.95rem;
  color: #334155;
  margin: 0 0 0.75rem 0;
}
.progress-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.progress-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.set-meta {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.date {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
}
.volume-tag {
  font-size: 0.75rem;
  color: #64748b;
}
.set-value {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  color: #0f172a;
}
.max-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  color: #3b82f6;
  font-weight: 700;
}
.set-value strong {
  font-size: 1.05rem;
}
.loading-state, .empty-state, .no-data {
  text-align: center;
  padding: 2rem;
  color: #64748b;
}
</style>