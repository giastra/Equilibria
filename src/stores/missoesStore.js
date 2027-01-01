import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import conteudo from '@/data/conteudo.json'
import { hoje } from '@/utils/datas'
import { useJogadorStore } from './jogadorStore'
import { useMapaStore } from './mapaStore'

// cada tipo de missão (conteudo.json > tiposMissao) define o XP, a Energia e a zona por defeito
const tipoDe = (id) => conteudo.tiposMissao.find((t) => t.id === id) ?? conteudo.tiposMissao[0]

// as missões sem data vão para o fim da lista
const porData = (a, b) => (a.data ?? '9999').localeCompare(b.data ?? '9999')

export const useMissoesStore = defineStore('missoes', {
  state: () => ({
    missoes: [],
  }),

  getters: {
    // tipos que o utilizador pode escolher ao criar uma missão (para o formulário)
    tipos: () => conteudo.tiposMissao,

    // missões com a data de hoje; as antigas sem data continuam a usar o campo "hoje"
    missoesHoje: (state) => state.missoes.filter((m) => (m.data ? m.data === hoje() : m.hoje)),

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

    // missoesStore.porTipo('avaliacao'), ordenadas por data
    porTipo: (state) => (tipo) => state.missoes.filter((m) => m.tipo === tipo).sort(porData),

    // missões por fazer de hoje em diante, ordenadas por data
    proximas: (state) => state.missoes.filter((m) => !m.feita && m.data && m.data >= hoje()).sort(porData),

    avaliacoes() {
      return this.porTipo('avaliacao')
    },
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

    // POST /missoes. Recebe { titulo, tipo, cadeira, data, duracao } e, opcionalmente, zonaId e categoria.
    // O XP e a Energia vêm sempre do tipo (o utilizador não os escolhe); a zona vem do tipo se não for indicada.
    async criarMissao(dados) {
      const tipo = tipoDe(dados.tipo)
      const nova = {
        titulo: dados.titulo,
        tipo: tipo.id,
        categoria: dados.categoria ?? tipo.nome,
        cadeira: dados.cadeira ?? null,
        data: dados.data ?? null,
        duracao: dados.duracao ?? null,
        zonaId: dados.zonaId ?? tipo.zonaId,
        xp: tipo.xp,
        energia: tipo.energia,
        feita: false,
        hoje: false,
        utilizadorId: UTILIZADOR_ID,
      }
      try {
        const criada = await api.post(API_BASE_URL, 'missoes', nova)
        this.missoes.push(criada)
        await useMapaStore().verificarDesbloqueios() // a zona da missão abre se ainda estava fechada
        return criada
      } catch (error) {
        console.error(error)
      }
    },

    // PATCH /missoes/:id com os campos alterados
    async editarMissao(id, alteracoes) {
      // mudar o tipo muda também o XP e a Energia
      if (alteracoes.tipo) {
        const tipo = tipoDe(alteracoes.tipo)
        alteracoes = { ...alteracoes, xp: tipo.xp, energia: tipo.energia }
      }
      try {
        await api.patch(API_BASE_URL, `missoes/${id}`, alteracoes)
        const missao = this.missoes.find((m) => m.id === id)
        if (missao) Object.assign(missao, alteracoes)
        if (alteracoes.zonaId) await useMapaStore().verificarDesbloqueios()
      } catch (error) {
        console.error(error)
      }
    },

    // DELETE /missoes/:id
    async apagarMissao(id) {
      try {
        await api.del(API_BASE_URL, `missoes/${id}`)
        this.missoes = this.missoes.filter((m) => m.id !== id)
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
        await jogador.aplicarEfeitos({ xp: sentido * missao.xp, energia: sentido * missao.energia })
        if (feita) await jogador.darBadge('1') // Primeiro Passo (só conta a primeira vez)
      } catch (error) {
        console.error(error)
      }
    },
  },
})
