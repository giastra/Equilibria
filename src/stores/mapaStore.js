import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL } from '@/api/config'
import { useJogadorStore } from './jogadorStore'
import { useMissoesStore } from './missoesStore'

export const useMapaStore = defineStore('mapa', {
  state: () => ({
    dadosZonas: [],
    selecionada: null, // null = mostra a zona onde o jogador está
  }),

  getters: {
    // O Início e o Mapa usam o mesmo limite do GDD. Aos 30 pontos o céu já está limpo.
    nublado() {
      const jogador = useJogadorStore()
      return jogador.carregado && jogador.utilizador.energia < 30
    },

    zonas() {
      return useMissoesStore().etapas.flatMap(etapa => {
        const dados = this.dadosZonas.find(z => z.id === etapa.id)
        return dados ? [{ ...dados, ...etapa }] : []
      })
    },

    zonaAtual() {
      const atual = useMissoesStore().etapaAtual
      return this.zonas.find(z => z.id === atual.id)
    },

    zona() {
      return this.zonas.find(z => z.id === this.selecionada && !z.bloqueada) ?? this.zonaAtual
    },
  },

  actions: {
    // GET /zonas
    async fetchZonas() {
      try {
        this.dadosZonas = await api.get(API_BASE_URL, 'zonas')
      } catch (error) {
        console.error(error)
      }
    },

    escolher(zona) {
      const destino = this.zonas.find(z => z.id === zona.id)
      if (!destino || destino.bloqueada) return
      this.selecionada = destino.id === this.zonaAtual.id ? null : destino.id
    },
  },
})
