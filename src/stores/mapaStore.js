import { defineStore } from 'pinia'
import conteudo from '@/data/conteudo.json'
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
    // as zonas são conteúdo fixo (conteudo.json)
    fetchZonas() {
      this.zonas = conteudo.zonas
    },

    escolher(zona) {
      if (!zona.bloqueada) this.selecionada = zona.id
    },
  },
})
