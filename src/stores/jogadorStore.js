import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import conteudo from '@/data/conteudo.json'
import { horas } from '@/utils/formatar'
import { useMapaStore } from './mapaStore'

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

    // soma os efeitos aos campos do utilizador e guarda só os que mudaram, dentro dos limites:
    // energiaMax 10–100, energia 0–energiaMax, desempenho 0–20, rede de suporte 0–100, XP e noites >= 0
    // ex.: aplicarEfeitos({ xp: 20, energia: -30, energiaMax: -10, noitesSemDormir: 1 })
    async aplicarEfeitos(efeitos = {}) {
      const u = this.utilizador
      if (!u) return
      const limitar = (v, min, max) => Math.min(max, Math.max(min, v))
      const soma = (campo) => (u[campo] ?? 0) + (efeitos[campo] ?? 0)

      const energiaMax = limitar(soma('energiaMax'), 10, 100)
      const novos = {
        xp: Math.max(0, soma('xp')),
        energiaMax,
        energia: limitar(soma('energia'), 0, energiaMax),
        desempenhoAcademico: limitar(soma('desempenhoAcademico'), 0, 20),
        redeSuporte: limitar(soma('redeSuporte'), 0, 100),
        noitesSemDormir: Math.max(0, soma('noitesSemDormir')),
      }

      const alteracoes = Object.fromEntries(Object.entries(novos).filter(([campo, v]) => v !== u[campo]))
      if (Object.keys(alteracoes).length) await this.guardar(alteracoes)

      // Mestre do Equilíbrio ao chegar ao último nível
      if (!this.proximoTitulo) await this.darBadge('5')

      // zonas que abrem por nível (ex.: Auditório no Navegador)
      if (alteracoes.xp !== undefined) await useMapaStore().verificarDesbloqueios()
    },

    // junta um badge (id do conteudo.json) ao utilizador, se ainda não o tiver
    async darBadge(id) {
      const u = this.utilizador
      if (!u || !id || u.badges.includes(id)) return false
      await this.guardar({ badges: [...u.badges, id] })
      return true
    },
  },
})
