import { defineStore } from 'pinia'
import { useJogadorStore } from './jogadorStore'
import { useMissoesStore } from './missoesStore'
import { useBemEstarStore } from './bemEstarStore'
import { preencher } from '@/utils/formatar'
import lumi from '@/data/lumi.json'

export const useLumiStore = defineStore('lumi', {
  state: () => ({
    mensagens: lumi,
  }),

  getters: {
    // situação atual, por ordem de prioridade
    situacaoInicio() {
      const missoes = useMissoesStore()
      const bemEstar = useBemEstarStore()
      if (missoes.todasFeitasHoje) return 'todasFeitas'
      if (bemEstar.humorBaixo) return 'humorBaixo'
      if (bemEstar.humorHoje === 'normal') return 'humorNormal'
      return 'normal'
    },

    // mensagem + avatar do Lumi na página Início
    inicio() {
      const jogador = useJogadorStore()
      const missoes = useMissoesStore()
      const m = this.mensagens.inicio.find((x) => x.situacao === this.situacaoInicio)
      return {
        avatar: m.avatar,
        texto: preencher(m.texto, {
          nome: jogador.utilizador.nome,
          porFazer: missoes.porFazerHoje === 1 ? '1 missão' : `${missoes.porFazerHoje} missões`,
        }),
      }
    },
  },
})
