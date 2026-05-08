<template>
  <div :class="['demande-card', { 'card-main': isMain }]">
    <!-- En-tête de la demande -->
    <div class="demande-header">
      <div class="demande-title">
        <h3>{{ demande.numeroDemande }}</h3>
        <span class="type-demande">{{ demande.typeDemande }}</span>
      </div>
      <span :class="['statut-badge', getStatusClass(demande.statutActuel)]">
        {{ demande.statutActuel }}
      </span>
    </div>

    <!-- Informations principales -->
    <div class="demande-info">
      <div class="info-column">
        <div class="info-block">
          <h4>📋 Informations Générales</h4>
          <div class="info-row">
            <span class="info-label">Type Motif:</span>
            <span class="info-value">{{ demande.typeMotif || '-' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Date Demande:</span>
            <span class="info-value">{{ formatDateTime(demande.dateDemande) }}</span>
          </div>
          <div class="info-row" v-if="demande.dateTraitement">
            <span class="info-label">Date Traitement:</span>
            <span class="info-value">{{ formatDateTime(demande.dateTraitement) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Avec Données Antérieures:</span>
            <span class="info-value">{{ demande.avecDonneesAnterieures ? 'Oui' : 'Non' }}</span>
          </div>
        </div>
      </div>

      <div class="info-column">
        <div class="info-block">
          <h4>👤 Données Demandeur</h4>
          <div class="info-row">
            <span class="info-label">Nom:</span>
            <span class="info-value">{{ demande.nomDemandeur }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Prénom:</span>
            <span class="info-value">{{ demande.prenomDemandeur }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Passeport:</span>
            <span class="info-value">{{ demande.numeroPasport }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">{{ demande.email || '-' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Historique des statuts (Timeline) -->
    <div v-if="demande.historiqueStatuts && demande.historiqueStatuts.length > 0" class="historique-section">
      <h4>⏱️ Historique des Statuts</h4>
      <div class="timeline">
        <div v-for="(statut, index) in sortedHistorique" :key="index" class="timeline-item">
          <div class="timeline-marker" :class="getStatusClass(statut.statut)"></div>
          <div class="timeline-content">
            <span class="timeline-statut">{{ statut.statut }}</span>
            <span class="timeline-date">{{ formatDateTime(statut.dateStatut) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- QR Code -->
    <div v-if="demande.qrCodeBase64 || demande.qrCodeGenerated" class="qrcode-section">
      <h4>📱 QR Code de Suivi</h4>
      <div class="qrcode-container">
        <div v-if="demande.qrCodeData" class="qrcode-image">
          <img :src="demande.qrCodeData" alt="QR Code" />
          <p class="qrcode-url">{{ demande.qrCodeUrl }}</p>
        </div>
        <div v-else class="qrcode-placeholder">
          <p>QR Code non encore généré</p>
          <button @click="generateQRCode" class="btn-generate">🔄 Générer le QR Code</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { API_BASE_URL } from '../config'

const props = defineProps({
  demande: {
    type: Object,
    required: true
  },
  isMain: {
    type: Boolean,
    default: false
  }
})

const sortedHistorique = computed(() => {
  if (!props.demande.historiqueStatuts) return []
  return [...props.demande.historiqueStatuts].sort((a, b) => 
    new Date(a.dateStatut) - new Date(b.dateStatut)
  )
})

const getStatusClass = (statut) => {
  if (!statut) return ''
  const normalized = statut.toUpperCase()
  if (normalized.includes('APPROUVE')) return 'status-approved'
  if (normalized.includes('REFUSE')) return 'status-refused'
  if (normalized.includes('CREE') || normalized.includes('CREÉ')) return 'status-created'
  if (normalized.includes('SCAN')) return 'status-scan'
  return 'status-pending'
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateQRCode = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/demandes/${props.demande.demandeId}/qrcode`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      console.error('Erreur lors de la génération du QR Code')
      return
    }
    
    const qrCodeData = await response.json()
    props.demande.qrCodeData = qrCodeData.qrCodeBase64
    props.demande.qrCodeUrl = qrCodeData.qrCodeUrl
    props.demande.qrCodeGenerated = true
  } catch (err) {
    console.error('Erreur:', err)
  }
}
</script>


<style scoped>
.demande-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.demande-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  border-color: #667eea;
}

.demande-card.card-main {
  background: linear-gradient(135deg, #f0f4ff 0%, #f8f9ff 100%);
  border: 2px solid #667eea;
}

.demande-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.demande-title h3 {
  margin: 0;
  color: #333;
  font-size: 1.3em;
  font-weight: 600;
}

.type-demande {
  display: inline-block;
  background: #f0f0f0;
  color: #666;
  padding: 4px 10px;
  border-radius: 5px;
  font-size: 0.85em;
  margin-top: 5px;
}

.statut-badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.statut-badge.status-approved {
  background: #d4edda;
  color: #155724;
}

.statut-badge.status-refused {
  background: #f8d7da;
  color: #721c24;
}

.statut-badge.status-pending,
.statut-badge.status-created,
.statut-badge.status-scan {
  background: #fff3cd;
  color: #856404;
}

.demande-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.info-column {
  display: flex;
  flex-direction: column;
}

.info-block {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.info-block h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 0.95em;
  font-weight: 600;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
  font-size: 0.9em;
}

.info-label {
  font-weight: 600;
  color: #666;
  min-width: 150px;
  margin-right: 10px;
}

.info-value {
  color: #333;
  text-align: right;
  flex: 1;
}

.historique-section {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border-top: 2px solid #e0e0e0;
  margin-top: 20px;
}

.historique-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1em;
  font-weight: 600;
}

.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 20px;
  bottom: 0;
  width: 2px;
  background: linear-gradient(180deg, #667eea, #764ba2);
}

.timeline-item {
  display: flex;
  margin-bottom: 16px;
  position: relative;
}

.timeline-marker {
  position: absolute;
  left: -27px;
  top: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 3px solid white;
  background: #ddd;
  transition: all 0.3s;
}

.timeline-marker.status-approved {
  background: #28a745;
  border-color: white;
  box-shadow: 0 0 0 2px #28a745;
}

.timeline-marker.status-refused {
  background: #dc3545;
  border-color: white;
  box-shadow: 0 0 0 2px #dc3545;
}

.timeline-marker.status-pending,
.timeline-marker.status-created,
.timeline-marker.status-scan {
  background: #ffc107;
  border-color: white;
  box-shadow: 0 0 0 2px #ffc107;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.timeline-statut {
  font-weight: 600;
  color: #333;
  font-size: 0.95em;
}

.timeline-date {
  font-size: 0.85em;
  color: #999;
}

.qrcode-section {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border-top: 2px solid #e0e0e0;
  margin-top: 20px;
  text-align: center;
}

.qrcode-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1em;
  font-weight: 600;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.qrcode-image {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.qrcode-image img {
  max-width: 300px;
  height: auto;
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 10px;
  background: white;
}

.qrcode-url {
  font-size: 0.85em;
  color: #667eea;
  word-break: break-all;
  margin: 0;
  font-family: monospace;
}

.qrcode-placeholder {
  padding: 30px;
  background: white;
  border: 2px dashed #ddd;
  border-radius: 8px;
  color: #999;
}

.btn-generate {
  padding: 10px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-generate:hover {
  background: #764ba2;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
}

@media (max-width: 768px) {
  .demande-header {
    flex-direction: column;
    gap: 10px;
  }

  .demande-info {
    grid-template-columns: 1fr;
  }

  .info-row {
    flex-direction: column;
    gap: 4px;
  }

  .info-label {
    min-width: unset;
  }

  .info-value {
    text-align: left;
  }

  .qrcode-image img {
    max-width: 250px;
  }
}
</style>
