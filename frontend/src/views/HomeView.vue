<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useWorkoutSession } from '../composables/useWorkoutSession'

const { user } = useAuth()
const { sessions, isLoading, fetchSessions } = useWorkoutSession()

// Ambil data riwayat sesi dari backend saat halaman dimuat
onMounted(() => {
  fetchSessions()
})

// Fungsi pembantu untuk memformat tanggal ISO menjadi format lokal Indonesia
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}
</script>

<template>
  <div class="home-container">
    
    <!-- Header Area -->
    <header class="dashboard-header">
      <div class="greeting">
        <p>Selamat datang kembali,</p>
        <!-- Tampilkan nama user jika sudah ter-load, jika belum tampilkan teks fallback -->
        <h1>{{ user ? user.name : 'Atlet' }}! 💪</h1>
      </div>
      <!-- Tombol Navbar Tambahan (Opsional) -->
      <div class="header-actions">
        <RouterLink to="/exercises" class="btn-outline">Katalog</RouterLink>
      </div>
    </header>

    <!-- Call to Action -->
    <section class="quick-action">
      <RouterLink to="/record" class="btn-primary-large">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        Mulai Latihan Baru
      </RouterLink>
    </section>

    <!-- History Feed -->
    <section class="history-section">
      <h2 class="section-title">Riwayat Latihan Terakhir</h2>

      <div v-if="isLoading" class="loading-state">
        <div class="spinner"></div>
        <p>Memuat riwayat latihan...</p>
      </div>

      <div v-else-if="sessions.length === 0" class="empty-state card">
        <h3>Belum ada data 🥲</h3>
        <p>Kamu belum mencatat sesi latihan apapun. Ayo mulai perjalanan kebugaranmu hari ini!</p>
      </div>

      <div v-else class="feed-container">
        <!-- Card Riwayat Sesi -->
        <div v-for="session in sessions" :key="session.id" class="card session-card">
          
          <div class="session-header">
            <div>
              <!-- Tampilkan Day Type jika ada, jika tidak gunakan teks default -->
              <h3 class="day-type">{{ session.day_type || 'Sesi Latihan' }}</h3>
              <span class="session-date">{{ formatDate(session.date) }}</span>
            </div>
            
            <RouterLink 
              :to="{ name: 'session-detail', params: { id: session.id } }" 
              class="btn-detail" 
              title="Lihat Detail"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
            </RouterLink>
          </div>

          <div v-if="session.notes" class="session-notes">
            <p>"{{ session.notes }}"</p>
          </div>

          <!-- Cuplikan Set Latihan (Mini Table) -->
          <div class="sets-preview">
            <table class="mini-table">
              <tbody>
                <tr v-for="(set, index) in session.sets" :key="set.id || index">
                  <td class="set-number">{{ set.set_number }}</td>
                  <td class="exercise-name">{{ set.exercise_name }}</td>
                  <td class="set-metrics">
                    <!-- Tampilkan matriks secara kondisional -->
                    <span v-if="set.weight_kg !== null">{{ set.weight_kg }}kg × {{ set.reps }}</span>
                    <span v-else-if="set.reps !== null">{{ set.reps }} reps</span>
                    <span v-else-if="set.duration_seconds !== null">{{ set.duration_seconds }}s</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* Mobile First Layout */
.home-container {
  max-width: 600px;
  margin: 0 auto;
  padding-bottom: 3rem;
}

/* Header */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
}
.greeting p {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
}
.greeting h1 {
  margin: 0.25rem 0 0 0;
  font-size: 1.75rem;
  color: #0f172a;
}
.btn-outline {
  padding: 0.5rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 99px;
  color: #334155;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.85rem;
  transition: background 0.2s;
}
.btn-outline:hover {
  background: #f1f5f9;
}

/* Quick Action */
.quick-action {
  margin-bottom: 2.5rem;
}
.btn-primary-large {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 1.25rem;
  background-color: #3b82f6;
  color: white;
  border-radius: 16px;
  text-decoration: none;
  font-size: 1.15rem;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transition: transform 0.1s;
}
.btn-primary-large:active {
  transform: scale(0.98);
}

/* History Section */
.section-title {
  font-size: 1.2rem;
  color: #1e293b;
  margin-bottom: 1rem;
}
.card {
  background: white;
  padding: 1.25rem;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.25rem;
  border: 1px solid #f1f5f9;
}
.empty-state {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #64748b;
}
.empty-state h3 {
  color: #0f172a;
  margin-bottom: 0.5rem;
}

/* Session Card */
.session-card {
  transition: box-shadow 0.2s;
}
.session-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
}
.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #f1f5f9;
}
.day-type {
  margin: 0 0 0.25rem 0;
  font-size: 1.1rem;
  color: #0f172a;
}
.session-date {
  font-size: 0.85rem;
  color: #64748b;
}
.btn-detail {
  color: #94a3b8;
  padding: 0.5rem;
}
.btn-detail:hover {
  color: #3b82f6;
}
.session-notes {
  background: #f8fafc;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #475569;
  font-style: italic;
  margin-bottom: 1rem;
  border-left: 3px solid #cbd5e1;
}
.session-notes p {
  margin: 0;
}

/* Mini Table untuk Preview Set */
.mini-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.mini-table td {
  padding: 0.4rem 0;
  border-bottom: 1px dashed #e2e8f0;
}
.mini-table tr:last-child td {
  border-bottom: none;
}
.set-number {
  width: 10%;
  color: #94a3b8;
  font-weight: 600;
}
.exercise-name {
  width: 55%;
  color: #334155;
  font-weight: 500;
}
.set-metrics {
  width: 35%;
  text-align: right;
  color: #0f172a;
  font-weight: 600;
}

/* Loading Spinner */
.loading-state {
  text-align: center;
  padding: 3rem 0;
  color: #64748b;
}
.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem auto;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>