import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import conteudo from '@/data/conteudo.json'

const hoje = () => new Date().toISOString().slice(0, 10)

export const useBemEstarStore = defineStore('bemEstar', {
  state: () => ({
    humores: [],
    atividades: [],
    registoHoje: null, // registo emocional de hoje (se já existir)
    atividadeEscolhida: 'grupo',
  }),

  getters: {
    humorHoje: (state) => state.registoHoje?.humor ?? null,
    humorBaixo() {
      return this.humorHoje === 'esgotado' || this.humorHoje === 'baixo'
    },
  },

  actions: {
    // humores e atividades são conteúdo fixo (conteudo.json)
    fetchOpcoes() {
      this.humores = conteudo.humores
      this.atividades = conteudo.atividades
    },

    // GET /registos?utilizadorId=...&data=AAAA-MM-DD
    async fetchRegistoHoje() {
      try {
        const registos = await api.get(API_BASE_URL, `registos?utilizadorId=${UTILIZADOR_ID}&data=${hoje()}`)
        this.registoHoje = registos[0] ?? null
      } catch (error) {
        console.error(error)
      }
    },

    // guarda o humor de hoje: PATCH se já houver registo, senão POST
    async registarHumor(humor) {
      try {
        if (this.registoHoje) {
          await api.patch(API_BASE_URL, `registos/${this.registoHoje.id}`, { humor })
          this.registoHoje.humor = humor
        } else {
          this.registoHoje = await api.post(API_BASE_URL, 'registos', { utilizadorId: UTILIZADOR_ID, data: hoje(), humor })
        }
      } catch (error) {
        console.error(error)
      }
    },

    // guarda humor, stress e sono de hoje; devolve true se for a 1.ª vez completa no dia
    async registarDia({ humor, stress, sono }) {
      try {
        const dados = { humor, stress, sono }
        const primeiraVez = this.registoHoje?.stress == null
        if (this.registoHoje) {
          await api.patch(API_BASE_URL, `registos/${this.registoHoje.id}`, dados)
          Object.assign(this.registoHoje, dados)
        } else {
          this.registoHoje = await api.post(API_BASE_URL, 'registos', { utilizadorId: UTILIZADOR_ID, data: hoje(), ...dados })
        }
        return primeiraVez
      } catch (error) {
        console.error(error)
      }
    },

    escolherAtividade(id) {
      this.atividadeEscolhida = id
    },
  },
})
