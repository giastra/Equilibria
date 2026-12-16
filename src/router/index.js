import { createRouter, createWebHistory } from 'vue-router'
import InicioView from '../views/InicioView.vue'
import MapaView from '../views/MapaView.vue'
import MissoesView from '../views/MissoesView.vue'
import PerfilView from '../views/PerfilView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'inicio', component: InicioView },
    { path: '/mapa', name: 'mapa', component: MapaView },
    { path: '/missoes', name: 'missoes', component: MissoesView },
    { path: '/perfil', name: 'perfil', component: PerfilView },
  ],
})

export default router
