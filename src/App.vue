<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <nav>
    <RouterLink to="/">Início</RouterLink> |
    <RouterLink to="/mapa">Mapa</RouterLink> |
    <RouterLink to="/missoes">Missões</RouterLink> |
    <RouterLink to="/perfil">Perfil</RouterLink>
  </nav>

  <RouterView />
</template>