import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import { useJogadorStore } from './jogadorStore'

export const useMissoesStore = defineStore('missoes', {
  state: () => ({
    missoes: [],
  }),

  getters: {
    missoesHoje: (state) => state.missoes.filter((m) => m.hoje),

    feitasHoje() {
      return this.missoesHoje.filter((m) => m.feita).length
    },

    porFazerHoje() {
      return this.missoesHoje.length - this.feitasHoje
    },

    todasFeitasHoje() {
      return this.missoesHoje.length > 0 && this.porFazerHoje === 0
    },

    // missoesStore.porZona('biblioteca')
    porZona: (state) => (zonaId) => state.missoes.filter((m) => m.zonaId === zonaId),
  },

  actions: {
    // GET /missoes?utilizadorId=... (só as missões do utilizador)
    async fetchMissoes() {
      try {
        this.missoes = await api.get(API_BASE_URL, `missoes?utilizadorId=${UTILIZADOR_ID}`)
      } catch (error) {
        console.error(error)
      }
    },

    // marca/desmarca uma missão: PATCH /missoes/:id e aplica (ou desfaz) o XP e a Energia
    async alternarMissao(id) {
      const missao = this.missoes.find((m) => m.id === id)
      if (!missao) return

      const feita = !missao.feita
      try {
        await api.patch(API_BASE_URL, `missoes/${id}`, { feita })
        missao.feita = feita

        const sentido = feita ? 1 : -1
        const jogador = useJogadorStore()
        await jogador.aplicarEfeitos(sentido * missao.xp, sentido * missao.energia)
      } catch (error) {
        console.error(error)
      }
    },
  },
})
