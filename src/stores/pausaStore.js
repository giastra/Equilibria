import { defineStore } from 'pinia'
import conteudo from '@/data/conteudo.json'
import { useJogadorStore } from './jogadorStore'

const TRABALHO = 25 * 60
const DESCANSO = 5 * 60
const ENERGIA_PAUSA = 10

export const usePausaStore = defineStore('pausa', {
  state: () => ({
    fase: 'parado', // 'parado' | 'trabalho' | 'descanso'
    segundosRestantes: TRABALHO,
    ciclosFeitos: 0,
    recompensas: conteudo.recompensas,
    temporizador: null,
  }),

  getters: {
    minutos: (state) => String(Math.floor(state.segundosRestantes / 60)).padStart(2, '0'),
    segundos: (state) => String(state.segundosRestantes % 60).padStart(2, '0'),
    aCorrer: (state) => state.temporizador !== null,
  },

  actions: {
    // as recompensas são conteúdo fixo (conteudo.json)
    fetchRecompensas() {
      this.recompensas = conteudo.recompensas
    },

    iniciar() {
      if (this.temporizador) return
      if (this.fase === 'parado') {
        this.fase = 'trabalho'
        this.segundosRestantes = TRABALHO
      }
      this.temporizador = setInterval(() => this.passar(), 1000)
    },

    pausar() {
      clearInterval(this.temporizador)
      this.temporizador = null
    },

    reiniciar() {
      this.pausar()
      this.fase = 'parado'
      this.segundosRestantes = TRABALHO
    },

    passar() {
      this.segundosRestantes -= 1
      if (this.segundosRestantes > 0) return
      if (this.fase === 'trabalho') {
        this.fase = 'descanso'
        this.segundosRestantes = DESCANSO
      } else {
        this.concluirCiclo()
      }
    },

    // no fim do descanso: XP de bem-estar e Energia recuperada
    async concluirCiclo() {
      this.pausar()
      this.ciclosFeitos += 1
      this.fase = 'parado'
      this.segundosRestantes = TRABALHO
      const jogador = useJogadorStore()
      await jogador.aplicarEfeitos({ xp: this.recompensas?.pausa ?? 10, energia: ENERGIA_PAUSA })
    },
  },
})
