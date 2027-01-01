<script setup>
import { icon, img } from '../utils/assets'
import { sinal } from '../utils/formatar'
import { useJogadorStore } from '../stores/jogadorStore'
import { useMissoesStore } from '../stores/missoesStore'
import { useMapaStore } from '../stores/mapaStore'

const jogador = useJogadorStore()
const missoes = useMissoesStore()
const mapa = useMapaStore()
</script>

<template>
  <div v-if="jogador.carregado && mapa.zonas.length" class="pagina-mapa">
  <h1>Mapa do campus</h1>
  <p class="sub">Cada zona é um tipo de atividade. Clica numa zona para ver as missões disponíveis.</p>

  <div class="grelha">
    <!-- Mapa -->
    <section class="mapa">
      <svg class="caminhos" viewBox="0 0 880 700" preserveAspectRatio="none" aria-hidden="true">
        <g>
          <line x1="144" y1="174" x2="429" y2="352" />
          <line x1="684" y1="162" x2="429" y2="352" />
          <line x1="200" y1="552" x2="429" y2="352" />
          <line x1="429" y1="352" x2="631" y2="532" />
        </g>
      </svg>

      <span :class="['estas-aqui', `estas-aqui--${mapa.zonaAtual.id}`]">
        Estás aqui
      </span>

      <button v-for="z in mapa.zonas" :key="z.id"
        :class="['zona', `zona--${z.id}`, { ativa: mapa.zona.id === z.id, bloqueada: z.bloqueada }]"
        :disabled="z.bloqueada" @click="mapa.escolher(z)">
        <span class="zona-icone"><img :src="icon(z.icone)" alt="" /></span>
        <strong>{{ z.nome }}</strong>
        <small>{{ z.sub }}</small>
      </button>

      <span v-if="mapa.zonaBloqueada" class="aviso">{{ mapa.zonaBloqueada.aviso }}</span>
    </section>

    <!-- Painel da zona -->
    <aside class="cartao painel">
      <small class="etiqueta">ZONA SELECIONADA</small>
      <h2>{{ mapa.zona.nome }}</h2>
      <p class="descricao">{{ mapa.zona.descricao }}</p>

      <div class="tags">
        <span v-for="t in mapa.zona.tags" :key="t.t" :class="['tag', `tag--${t.tipo}`]">{{ t.t }}</span>
      </div>

      <h3>Missões aqui</h3>

      <label v-for="m in missoes.porZona(mapa.zona.id)" :key="m.id" :class="['missao', { feita: m.feita }]">
        <input type="checkbox" :checked="m.feita" class="escondido" @change="missoes.alternarMissao(m.id)" />
        <span class="caixa">
          <img v-if="m.feita" :src="icon('check-claro')" alt="Feita" />
        </span>
        <div class="missao-texto">
          <strong>{{ m.titulo }}</strong>
          <small>{{ m.categoria }} · {{ m.duracao }}</small>
        </div>
        <div class="missao-pontos">
          <span class="xp"><img :src="icon('xp-lilas')" alt="" />{{ sinal(m.xp) }} XP</span>
          <span class="en"><img :src="icon('energia-laranja')" alt="" />{{ sinal(m.energia) }}</span>
        </div>
      </label>

      <button class="botao">
        Ir para a {{ mapa.zona.nome }}
        <img :src="icon('seta-claro')" alt="" class="ico" />
      </button>
    </aside>
  </div>

  <div class="lumi">
    <div class="balao">
      <small>Lumi</small>
      <p>{{ mapa.zona.lumi }}</p>
    </div>
    <img :src="img(mapa.zona.avatar)" alt="Lumi" class="mascote" />
  </div>
  </div>
</template>
