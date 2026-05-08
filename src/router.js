import { createRouter, createWebHistory } from 'vue-router'
import SearchDemande from './components/SearchDemande.vue'
import TrackDemande from './components/TrackDemande.vue'

const routes = [
  {
    path: '/',
    name: 'Search',
    component: SearchDemande
  },
  {
    path: '/track',
    name: 'Track',
    component: TrackDemande
  },
  {
    path: '/track/:numeroDemande',
    name: 'TrackDirect',
    component: TrackDemande
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
