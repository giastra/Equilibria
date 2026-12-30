<script setup>
import { onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { icon, img } from './utils/assets'
import { useJogadorStore } from './stores/jogadorStore'
import { useMissoesStore } from './stores/missoesStore'
import { useBemEstarStore } from './stores/bemEstarStore'
import { useMapaStore } from './stores/mapaStore'

const route = useRoute()
const jogador = useJogadorStore()
const missoes = useMissoesStore()
const bemEstar = useBemEstarStore()
const mapa = useMapaStore()

// carrega os dados do JSON Server uma vez, ao abrir a app
onMounted(() => {
  jogador.fetchUtilizador()
  missoes.fetchMissoes()
  bemEstar.fetchOpcoes()
  bemEstar.fetchRegistoHoje()
  mapa.fetchZonas()
})

const links = [
  { nome: 'Início', rota: 'inicio', icone: 'inicio' },
  { nome: 'Mapa', rota: 'mapa', icone: 'mapa' },
  { nome: 'Missões', rota: 'missoes', icone: 'missoes' },
  { nome: 'Perfil', rota: 'perfil', icone: 'perfil' },
]

const ativo = (rota) => route.name === rota
</script>

<template>
  <header class="navbar">
    <RouterLink to="/" class="marca">
      <img :src="img('logo.png')" alt="" class="marca-icone" />
      <span class="marca-nome">Equilibria</span>
    </RouterLink>

    <nav class="links">
      <RouterLink v-for="l in links" :key="l.rota" :to="{ name: l.rota }">
        <img :src="icon(`${l.icone}-${ativo(l.rota) ? 'escuro' : 'claro'}`)" alt="" class="ico" />
        {{ l.nome }}
      </RouterLink>
    </nav>

    <div class="direita">
      <span class="energia">
        <img :src="icon('energia-escuro')" alt="" class="ico" />
        {{ jogador.carregado ? jogador.utilizador.energia : '–' }}%
      </span>
      <img :src="icon('sino-claro')" alt="Notificações" class="ico" />
      <span class="avatar">{{ jogador.carregado ? jogador.utilizador.nome[0] : '' }}</span>
    </div>
  </header>

  <main class="conteudo">
    <RouterView />
  </main>
</template>
