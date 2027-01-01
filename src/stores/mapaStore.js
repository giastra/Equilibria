import { defineStore } from 'pinia'
import conteudo from '@/data/conteudo.json'
import { useJogadorStore } from './jogadorStore'
import { useMissoesStore } from './missoesStore'

// Desbloqueio das zonas (conteudo.json > zonas[].desbloqueio):
//   { tipo: 'inicio' }                  aberta desde o início (a Residência)
//   { tipo: 'missao' }                  abre na primeira vez que o utilizador tem uma missão nessa zona
//   { tipo: 'nivel', nivel: 'Navegador' } abre quando o XP chega ao xpMin desse nível
// As zonas abertas ficam em utilizador.zonasDesbloqueadas (não voltam a fechar).

export const useMapaStore = defineStore('mapa', {
  state: () => ({
    lista: [], // zonas tal como estão no conteudo.json
    selecionada: null, // null = mostra a zona onde o jogador está
    novaZona: null, // zona acabada de desbloquear (para o ecrã mostrar a fala do Lumi); limparNovaZona() apaga
  }),

  getters: {
    // ids das zonas abertas para este utilizador
    desbloqueadas: (state) => {
      const u = useJogadorStore().utilizador
      const inicio = state.lista.filter((z) => z.desbloqueio?.tipo === 'inicio').map((z) => z.id)
      return [...new Set([...inicio, ...(u?.zonasDesbloqueadas ?? [])])]
    },

    // zonas com "bloqueada" calculado para este utilizador (e o ícone de cadeado enquanto fechadas)
    zonas(state) {
      return state.lista.map((z) => {
        const bloqueada = !this.desbloqueadas.includes(z.id)
        return { ...z, bloqueada, icone: bloqueada ? (z.iconeBloqueada ?? 'cadeado-claro') : z.icone }
      })
    },

    // zona onde o jogador está ("Estás aqui")
    zonaAtual() {
      const jogador = useJogadorStore()
      return this.zonas.find((z) => z.id === jogador.utilizador.zonaAtual)
    },

    // zona aberta no painel
    zona() {
      return this.zonas.find((z) => z.id === this.selecionada) ?? this.zonaAtual
    },

    // a primeira zona ainda bloqueada (ou null se já estão todas abertas)
    zonaBloqueada() {
      return this.zonas.find((z) => z.bloqueada) ?? null
    },
  },

  actions: {
    // as zonas são conteúdo fixo (conteudo.json)
    fetchZonas() {
      this.lista = conteudo.zonas
    },

    escolher(zona) {
      if (!zona.bloqueada) this.selecionada = zona.id
    },

    // abre as zonas fechadas cuja regra já se cumpre; chamada depois de criar/editar missões e de ganhar XP.
    // Devolve as zonas abertas agora (a última fica em novaZona)
    async verificarDesbloqueios() {
      const jogador = useJogadorStore()
      const u = jogador.utilizador
      if (!u) return []
      const missoes = useMissoesStore().missoes

      const abrir = this.lista.filter((z) => {
        if (this.desbloqueadas.includes(z.id)) return false
        const regra = z.desbloqueio
        if (regra?.tipo === 'missao') return missoes.some((m) => m.zonaId === z.id)
        if (regra?.tipo === 'nivel') {
          const nivel = conteudo.niveis.find((n) => n.titulo === regra.nivel)
          return !!nivel && u.xp >= nivel.xpMin
        }
        return false
      })

      if (abrir.length) {
        await jogador.guardar({ zonasDesbloqueadas: [...(u.zonasDesbloqueadas ?? []), ...abrir.map((z) => z.id)] })
        this.novaZona = abrir.at(-1)
      }
      return abrir
    },

    limparNovaZona() {
      this.novaZona = null
    },
  },
})
