import { defineStore } from 'pinia'
import historia from '@/data/momentos.json'
import storyletsData from '@/data/storylets.json'
import { diasAte, hoje, quando } from '@/utils/datas'
import { useJogadorStore } from './jogadorStore'
import { useMissoesStore } from './missoesStore'

// { campo, op, valor } comparado com os campos do utilizador; sem condição = verdadeira
export function condicaoVerdadeira(condicao, utilizador) {
  if (!condicao) return true
  const v = utilizador[condicao.campo] ?? 0
  switch (condicao.op) {
    case '<': return v < condicao.valor
    case '<=': return v <= condicao.valor
    case '>': return v > condicao.valor
    case '>=': return v >= condicao.valor
    case '==': return v === condicao.valor
    default: return false
  }
}

// troca {cadeira}, {titulo} e {quando} pelos dados da missão que disparou o momento
function preencher(texto, missao) {
  if (!missao) return texto
  return texto
    .replaceAll('{cadeira}', missao.cadeira ?? missao.titulo)
    .replaceAll('{titulo}', missao.titulo)
    .replaceAll('{quando}', missao.data ? quando(missao.data) : 'em breve')
}

// escolhe a missão de referência de um gatilho entre as missões (com data) do tipo pedido
function missaoDoGatilho(gatilho, lista) {
  if (gatilho.qual === 'primeira') return lista[0]
  if (gatilho.qual === 'ultima') return lista.length > 1 ? lista.at(-1) : undefined // com uma só, fica para o "primeira"
  return lista.find((m) => !m.feita && diasAte(m.data) >= 0) // "qualquer": a próxima por fazer
}

// devolve a missão que dispara o momento ({} no gatilho "inicio") ou null se o gatilho não bate
function verificarGatilho(gatilho, missoes) {
  if (gatilho.tipo === 'inicio') return {}

  const lista = missoes.porTipo(gatilho.tipoMissao).filter((m) => m.data)
  const missao = missaoDoGatilho(gatilho, lista)
  if (!missao) return null
  const dias = diasAte(missao.data)

  if (gatilho.tipo === 'antesDe') {
    return !missao.feita && dias >= 0 && dias <= gatilho.diasAntes ? missao : null
  }
  if (gatilho.tipo === 'depoisDe') {
    if (dias > -gatilho.diasDepois) return null
    const haPendentes = lista.some((m) => m.id !== missao.id && !m.feita && m.data >= hoje())
    return !gatilho.haPendentes || haPendentes ? missao : null
  }
  return null
}

export const useMomentosStore = defineStore('momentos', {
  state: () => ({
    momentos: historia.momentos,
    escolhas: historia.escolhas,
    finais: [...historia.finais].sort((a, b) => a.ordem - b.ordem),
    aviso: storyletsData.aviso,
    storylets: storyletsData.storylets,
    escolhaPendente: null, // escolha à espera da resposta ao aviso de energia baixa
    dia: hoje(), // dia usado nos gatilhos; atualizarDia() faz os getters voltarem a verificar
  }),

  getters: {
    // o primeiro momento ainda não feito cujo gatilho bate com as missões do utilizador (ou null)
    momentoAtivo(state) {
      const u = useJogadorStore().utilizador
      if (!u) return null
      const missoes = useMissoesStore()
      const feitos = u.momentosFeitos ?? []
      void state.dia // dependência: recalcula quando o dia muda

      for (const momento of state.momentos) {
        if (feitos.includes(momento.id)) continue
        const missao = verificarGatilho(momento.gatilho, missoes)
        if (!missao) continue
        return {
          ...momento,
          missao: missao.id ? missao : null,
          texto: preencher(momento.texto, missao),
          textosExtra: momento.textosExtra.filter((t) => condicaoVerdadeira(t.condicao, u)).map((t) => preencher(t.texto, missao)),
        }
      }
      return null
    },

    // escolhas do momento ativo: estado "disponivel" ou "bloqueada" (as escondidas não aparecem)
    escolhasAtivas(state) {
      const momento = this.momentoAtivo
      const u = useJogadorStore().utilizador
      if (!momento) return []
      return state.escolhas
        .filter((e) => e.momentoId === momento.id)
        .map((e) => {
          if (condicaoVerdadeira(e.condicao, u)) return { ...e, estado: 'disponivel' }
          return e.textoBloqueada ? { ...e, estado: 'bloqueada' } : null
        })
        .filter(Boolean)
    },

    energiaBaixa: (state) => {
      const u = useJogadorStore().utilizador
      return !!u && u.energia < state.aviso.energiaMinima
    },

    // concluir esta missão deve mostrar o aviso primeiro? (missão que gasta Energia com a Energia baixa)
    avisoParaMissao() {
      return (id) => {
        const missao = useMissoesStore().missoes.find((m) => m.id === id)
        return !!missao && !missao.feita && missao.energia < 0 && this.energiaBaixa
      }
    },

    // a próxima storylet ainda não vista (ou null se já viu todas)
    storyletSeguinte: (state) => {
      const vistas = useJogadorStore().utilizador?.storyletsVistas ?? []
      return state.storylets.find((s) => !vistas.includes(s.id)) ?? null
    },

    // o final, quando já não há avaliações por fazer e nenhum momento pendente (ou null)
    finalDoSemestre(state) {
      const u = useJogadorStore().utilizador
      const avaliacoes = useMissoesStore().avaliacoes
      if (!u || avaliacoes.length === 0 || avaliacoes.some((m) => !m.feita) || this.momentoAtivo) return null
      return (
        state.finais.find(
          (f) => f.condicoes.length === 0 || f.condicoes.some((grupo) => grupo.every((c) => condicaoVerdadeira(c, u))),
        ) ?? null
      )
    },
  },

  actions: {
    // chamar quando o dia pode ter mudado (ex.: ao abrir a app ou voltar a ela)
    atualizarDia() {
      this.dia = hoje()
    },

    // aplica uma escolha (ou a versão seDescansar), dá o badge e marca o momento como feito
    async aplicarEscolha(escolha, versao = escolha) {
      const jogador = useJogadorStore()
      await jogador.aplicarEfeitos(versao.efeitos ?? {})
      const ganhouBadge = await jogador.darBadge(versao.badge)
      const feitos = jogador.utilizador.momentosFeitos ?? []
      if (!feitos.includes(escolha.momentoId)) {
        await jogador.guardar({ momentosFeitos: [...feitos, escolha.momentoId] })
      }
      this.escolhaPendente = null
      return {
        tipo: 'consequencia',
        consequencia: versao.consequencia,
        lumi: versao.lumi,
        avatar: versao.avatar ?? escolha.avatar,
        badge: ganhouBadge ? versao.badge : null,
      }
    },

    // o utilizador escolhe uma opção do momento ativo.
    // Devolve { tipo: 'aviso', aviso } se tiver de passar pelo aviso, ou { tipo: 'consequencia', ... }
    async escolher(escolhaId) {
      const escolha = this.escolhasAtivas.find((e) => e.id === escolhaId && e.estado === 'disponivel')
      if (!escolha) return null
      if (escolha.passaPeloAviso && this.energiaBaixa) {
        this.escolhaPendente = escolha
        return { tipo: 'aviso', aviso: this.aviso }
      }
      return this.aplicarEscolha(escolha)
    },

    // resposta "Descansar primeiro" ao aviso: aplica o seDescansar da escolha
    async descansarPrimeiro() {
      const escolha = this.escolhaPendente
      if (!escolha) return null
      return this.aplicarEscolha(escolha, escolha.seDescansar ?? escolha)
    },

    // resposta "Ignorar e continuar": aplica a escolha e devolve também a storylet a mostrar
    async ignorarAviso() {
      const escolha = this.escolhaPendente
      if (!escolha) return null
      const storylet = this.storyletSeguinte
      const resultado = await this.aplicarEscolha(escolha)
      return { ...resultado, storylet }
    },

    // resposta a uma storylet (indice da opção). Certa: recompensa + respostaCerta; errada: explicacaoCompleta
    async responderStorylet(storyletId, indiceOpcao) {
      const storylet = this.storylets.find((s) => s.id === storyletId)
      if (!storylet) return null
      const jogador = useJogadorStore()
      const certa = !!storylet.opcoes[indiceOpcao]?.certa

      if (certa) {
        await jogador.aplicarEfeitos({ xp: storylet.recompensa?.xp ?? 0 })
        await jogador.darBadge(storylet.recompensa?.badge)
      }
      const vistas = jogador.utilizador.storyletsVistas ?? []
      if (!vistas.includes(storylet.id)) await jogador.guardar({ storyletsVistas: [...vistas, storylet.id] })

      return {
        certa,
        texto: certa ? storylet.respostaCerta : storylet.explicacaoCompleta,
        recompensa: certa ? storylet.recompensa : null,
      }
    },

    // fecha o semestre: guarda o final no utilizador e dá o badge do final
    async terminarSemestre() {
      const final = this.finalDoSemestre
      if (!final) return null
      const jogador = useJogadorStore()
      await jogador.darBadge(final.badge)
      await jogador.guardar({ final: final.id })
      return final
    },
  },
})
