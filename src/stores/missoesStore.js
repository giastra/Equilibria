import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL } from '@/api/config'
import { useJogadorStore } from './jogadorStore'

const percurso = ['biblioteca', 'sala', 'bar', 'residencia', 'auditorio']

export const useMissoesStore = defineStore('missoes', {
  state: () => ({
    missoes: [],
    aGuardar: false,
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

    // Uma zona só abre quando todas as anteriores estão completas.
    etapas() {
      let aberta = true
      return percurso.map((id, indice) => {
        const lista = this.porZona(id)
        const feitas = lista.filter(m => m.feitaNoMapa).length
        const concluida = aberta && lista.length > 0 && feitas === lista.length
        const etapa = { id, numero: indice + 1, bloqueada: !aberta, concluida, feitas, total: lista.length }
        aberta = concluida
        return etapa
      })
    },

    etapaAtual() {
      return this.etapas.find(e => !e.concluida) ?? this.etapas.at(-1)
    },

    podeFazer() {
      return (id, noMapa = false) => {
        const m = this.missoes.find(item => item.id === id)
        if (!m) return false
        if (noMapa) return this.etapas.some(e => e.id === m.zonaId && !e.bloqueada)
        return m.zonaId === this.etapaAtual.id && !m.feita
      }
    },

    // missoesStore.porZona('biblioteca')
    porZona: (state) => (zonaId) => state.missoes.filter((m) => m.zonaId === zonaId),
  },

  actions: {
    // GET /missoes
    async fetchMissoes() {
      try {
        this.missoes = await api.get(API_BASE_URL, 'missoes')
      } catch (error) {
        console.error(error)
      }
    },

    // Desmarcar no mapa mantém o registo da recompensa já recebida.
    async alternarMissao(id, noMapa = false) {
      const missao = this.missoes.find((m) => m.id === id)
      if (this.aGuardar || !this.podeFazer(id, noMapa)) return

      this.aGuardar = true
      try {
        if (noMapa && missao.feitaNoMapa) {
          await api.patch(API_BASE_URL, 'missoes/' + id, { feitaNoMapa: false })
          missao.feitaNoMapa = false
          return
        }

        // Ao fechar a etapa, a próxima abre sem os vistos de uma passagem anterior.
        if (noMapa) {
          const atual = this.etapaAtual
          const seguinte = percurso[atual.numero]
          if (seguinte && atual.feitas + 1 === atual.total) {
            for (const tarefa of this.porZona(seguinte)) {
              if (!tarefa.feitaNoMapa) continue
              await api.patch(API_BASE_URL, 'missoes/' + tarefa.id, { feitaNoMapa: false })
              tarefa.feitaNoMapa = false
            }
          }
        }

        const alteracoes = noMapa ? { feita: true, feitaNoMapa: true } : { feita: true }
        await api.patch(API_BASE_URL, 'missoes/' + id, alteracoes)
        if (noMapa) missao.feitaNoMapa = true
        if (missao.feita) return
        missao.feita = true

        const jogador = useJogadorStore()
        await jogador.aplicarEfeitos(missao.xp, missao.energia)
      } catch (error) {
        console.error(error)
      } finally {
        this.aGuardar = false
      }
    },
  },
})
