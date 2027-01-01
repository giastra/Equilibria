import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import conteudo from '@/data/conteudo.json'
import { horas } from '@/utils/formatar'

export const useJogadorStore = defineStore('jogador', {
  state: () => ({
    utilizador: null,
    niveis: [],
  }),

  getters: {
    carregado: (state) => state.utilizador !== null && state.niveis.length > 0,

    // nível numérico: sobe a cada 100 XP (320 XP -> nível 4)
    nivel: (state) => Math.floor(state.utilizador.xp / 100) + 1,

    // título atual (Explorador, Construtor de Hábitos, ...)
    tituloAtual: (state) =>
      [...state.niveis].reverse().find((n) => state.utilizador.xp >= n.xpMin),

    // próximo título (null se já estiver no último)
    proximoTitulo: (state) => state.niveis.find((n) => n.xpMin > state.utilizador.xp) ?? null,

    // XP em que se chega ao próximo título
    xpObjetivo() {
      return this.proximoTitulo ? this.proximoTitulo.xpMin : this.utilizador.xp
    },

    xpEmFalta() {
      return this.xpObjetivo - this.utilizador.xp
    },

    // barras do cartão "A tua semana"
    metricasSemana: (state) => {
      const u = state.utilizador
      return [
        { nome: 'Desempenho académico', texto: `${u.desempenhoAcademico} / 20`, pct: (u.desempenhoAcademico / 20) * 100, cor: 'verde' },
        { nome: 'Rede de suporte', texto: `${u.redeSuporte}%`, pct: u.redeSuporte, cor: 'roxo' },
        { nome: 'Horas de sono (média)', texto: horas(u.sonoMedioMin), pct: (u.sonoMedioMin / u.objetivoSonoMin) * 100, cor: 'verde-agua' },
      ]
    },
  },

  actions: {
    // GET /utilizadores/:id (os níveis são conteúdo fixo, vêm do conteudo.json)
    async fetchUtilizador() {
      this.niveis = conteudo.niveis
      try {
        this.utilizador = await api.get(API_BASE_URL, `utilizadores/${UTILIZADOR_ID}`)
      } catch (error) {
        console.error(error)
      }
    },

    // PATCH /utilizadores/:id com os campos alterados
    async guardar(alteracoes) {
      try {
        await api.patch(API_BASE_URL, `utilizadores/${UTILIZADOR_ID}`, alteracoes)
        Object.assign(this.utilizador, alteracoes)
      } catch (error) {
        console.error(error)
      }
    },

    // soma XP e Energia (a Energia fica entre 0 e energiaMax)
    async aplicarEfeitos(xp = 0, energia = 0) {
      const u = this.utilizador
      const novaEnergia = Math.min(u.energiaMax, Math.max(0, u.energia + energia))
      const novoXp = Math.max(0, u.xp + xp)
      await this.guardar({ xp: novoXp, energia: novaEnergia })
    },
  },
})
