import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { API_BASE_URL, UTILIZADOR_ID } from '@/api/config'
import conteudo from '@/data/conteudo.json'
import { hoje } from '@/utils/datas'
import { useJogadorStore } from './jogadorStore'

// ordem das zonas no mapa (percurso da Clara)
const percurso = ['biblioteca', 'sala', 'bar', 'residencia', 'auditorio']

// cada tipo de missão (conteudo.json > tiposMissao) define o XP, a Energia e a zona por defeito
const tipoDe = (id) => conteudo.tiposMissao.find((t) => t.id === id) ?? conteudo.tiposMissao[0]

// as missões sem data vão para o fim da lista
const porData = (a, b) => (a.data ?? '9999').localeCompare(b.data ?? '9999')

export const useMissoesStore = defineStore('missoes', {
  state: () => ({
    missoes: [],
    aGuardar: false,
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

    // Uma zona só abre quando todas as anteriores estão completas.
    etapas() {
      let aberta = true
      return percurso.map((id, indice) => {
        const lista = this.porZona(id)
        const feitas = lista.filter((m) => m.feitaNoMapa).length
        const concluida = aberta && lista.length > 0 && feitas === lista.length
        const etapa = { id, numero: indice + 1, bloqueada: !aberta, concluida, feitas, total: lista.length }
        aberta = concluida
        return etapa
      })
    },

    etapaAtual() {
      return this.etapas.find((e) => !e.concluida) ?? this.etapas.at(-1)
    },

    podeFazer() {
      return (id, noMapa = false) => {
        const m = this.missoes.find((item) => item.id === id)
        if (!m) return false
        if (noMapa) return this.etapas.some((e) => e.id === m.zonaId && !e.bloqueada)
        return m.zonaId === this.etapaAtual.id && !m.feita
      }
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

    // POST /missoes. Recebe { titulo, tipo, cadeira, data (por defeito hoje), duracao } e, opcionalmente, zonaId e categoria.
    // O XP e a Energia vêm sempre do tipo (o utilizador não os escolhe); a zona vem do tipo se não for indicada.
    async criarMissao(dados) {
      const tipo = tipoDe(dados.tipo)
      const nova = {
        titulo: dados.titulo,
        tipo: tipo.id,
        categoria: dados.categoria ?? tipo.nome,
        cadeira: dados.cadeira ?? null,
        data: dados.data ?? hoje(), // sem data = missão para hoje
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
        await jogador.aplicarEfeitos({ xp: missao.xp, energia: missao.energia })
        await jogador.darBadge('1') // Primeiro Passo (só conta a primeira vez)
      } catch (error) {
        console.error(error)
      } finally {
        this.aGuardar = false
      }
    },
  },
})
