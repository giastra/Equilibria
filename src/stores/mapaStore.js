import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL } from '@/api/config'
import { useJogadorStore } from './jogadorStore'

export const useMapaStore = defineStore('mapa', {
  state: () => ({
    zonas: [],
    selecionada: null, // null = mostra a zona onde o jogador está
  }),

  getters: {
    // zona onde o jogador está ("Estás aqui")
    zonaAtual: (state) => {
      const jogador = useJogadorStore()
      return state.zonas.find((z) => z.id === jogador.utilizador.zonaAtual)
    },

    // zona aberta no painel
    zona() {
      return this.zonas.find((z) => z.id === this.selecionada) ?? this.zonaAtual
    },

    zonaBloqueada: (state) => state.zonas.find((z) => z.bloqueada),
  },

  actions: {
    // GET /zonas
    async fetchZonas() {
      try {
        this.zonas = await api.get(API_BASE_URL, 'zonas')
      } catch (error) {
        console.error(error)
      }
    },

    escolher(zona) {
      if (!zona.bloqueada) this.selecionada = zona.id
    },
  },
})
