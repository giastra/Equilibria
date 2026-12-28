<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { equilibraStore } from './stores/counter'
import { icon, img } from './utils/assets'

const route = useRoute()
const dados = equilibraStore()
dados.loadUser(0)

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
        {{ dados.getEnergy == null ? '…' : dados.getEnergy + '%' }}
      </span>
      <img :src="icon('sino-claro')" alt="Notificações" class="ico" />
      <span class="avatar">{{ dados.getName?.[0]?.toUpperCase() ?? '…' }}</span>
    </div>
  </header>

  <main class="conteudo">
    <RouterView />
  </main>
</template>

<style scoped>
.navbar {
  background: var(--azul);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 56px;
}

.marca {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}

.marca-icone {
  height: 56px;
  width: auto;
  display: block;
}

.marca-nome {
  color: #fff;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.ico {
  width: 20px;
  height: 20px;
  display: block;
}

.links {
  display: flex;
  gap: 8px;
}

.links a {
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  padding: 12px 20px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.links a.router-link-exact-active {
  background: var(--creme);
  color: var(--azul);
}

.direita {
  display: flex;
  align-items: center;
  gap: 16px;
}

.energia {
  background: var(--laranja);
  color: var(--azul);
  font-weight: 800;
  padding: 10px 16px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.avatar {
  background: var(--roxo-claro);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 800;
}

.conteudo {
  max-width: 1280px;
  margin: 0 auto;
  padding: 48px 80px;
}
</style>
