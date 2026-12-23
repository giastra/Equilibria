<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { icon, img } from './utils/assets'

const route = useRoute()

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
        72%
      </span>
      <img :src="icon('sino-claro')" alt="Notificações" class="ico" />
      <span class="avatar">A</span>
    </div>
  </header>

  <main class="conteudo">
    <RouterView />
  </main>
</template>
