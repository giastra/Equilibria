<script setup>
import { ref, computed } from 'vue'
import { icon, img } from '../utils/assets'

const estouEm = 'biblioteca'

const zonas = ref([
  {
    id: 'biblioteca',
    nome: 'Biblioteca',
    sub: 'Estudo individual',
    icone: 'livro-claro',
    descricao: 'Silêncio e foco. Aqui o estudo individual rende mais, mas gasta mais Energia.',
    tags: [
      { t: '−20 Energia', tipo: 'energia' },
      { t: '+20 XP', tipo: 'xp' },
      { t: '+ Desempenho', tipo: 'atributo' },
    ],
    missoes: [
      { id: 1, titulo: 'Rever apontamentos de Bases de Dados', detalhe: 'Sessão de estudo · 45 min', xp: 20, energia: -15, feita: false },
      { id: 2, titulo: 'Resumo do M02 de Gamificação', detalhe: 'Sessão de estudo · 1h', xp: 20, energia: -15, feita: false },
    ],
    lumi: 'A Biblioteca é ótima para estudar sozinho, mas cansa. Vai com Energia!',
    avatar: 'avatar-lumi.svg',
  },
  {
    id: 'sala',
    nome: 'Sala de grupo',
    sub: 'Estudo em grupo',
    icone: 'grupo-claro',
    descricao: 'Trabalhar com os colegas gasta menos Energia e reforça a tua rede de suporte.',
    tags: [
      { t: '−15 Energia', tipo: 'energia' },
      { t: '+10 XP', tipo: 'xp' },
      { t: '+ Rede de suporte', tipo: 'atributo' },
    ],
    missoes: [
      { id: 3, titulo: 'Ficha F08 de Vue', detalhe: 'Tarefa partilhada com a Clara · 1h30', xp: 10, energia: -15, feita: false },
    ],
    lumi: 'Em grupo cansa menos, e ainda reforças a tua Rede de suporte.',
    avatar: 'avatar-lumi.svg',
  },
  {
    id: 'bar',
    nome: 'Bar do campus',
    sub: 'Amigos e pausas',
    icone: 'grupo-claro',
    descricao: 'Uma pausa com amigos recupera Energia e mantém a rede de suporte.',
    tags: [
      { t: '+5 Energia', tipo: 'energia' },
      { t: '+10 XP', tipo: 'xp' },
      { t: '+ Rede de suporte', tipo: 'atributo' },
    ],
    missoes: [
      { id: 4, titulo: 'Almoço com o grupo do AMA', detalhe: 'Rede de suporte · 1h', xp: 10, energia: 5, feita: true },
    ],
    lumi: 'Uma pausa com amigos também conta. Aproveita para recuperar!',
    avatar: 'avatar-lumi-calmo.svg',
  },
  {
    id: 'residencia',
    nome: 'Residência',
    sub: 'Descanso e sono',
    icone: 'lua-claro',
    descricao: 'Descansar também é uma missão. Dormir bem ajuda a recuperar Energia.',
    tags: [
      { t: '+25 Energia', tipo: 'energia' },
      { t: '+ Bem-estar', tipo: 'atributo' },
    ],
    missoes: [
      { id: 5, titulo: 'Dormir antes da meia-noite', detalhe: 'Descanso · 8h', xp: 10, energia: 25, feita: false },
    ],
    lumi: 'Dormir bem é das melhores jogadas para amanhã.',
    avatar: 'avatar-lumi-cansado.svg',
  },
  {
    id: 'auditorio',
    nome: 'Auditório',
    sub: 'Época de exames',
    icone: 'cadeado-claro',
    bloqueada: true,
    aviso: 'Desbloqueia no nível Navegador',
  },
])

const selecionada = ref('biblioteca')
const zona = computed(() => zonas.value.find((z) => z.id === selecionada.value))
const zonaAtual = computed(() => zonas.value.find((z) => z.id === estouEm))

const escolher = (z) => {
  if (!z.bloqueada) selecionada.value = z.id
}

const sinal = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)
</script>

<template>
  <div class="pagina-mapa">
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

      <span :class="['estas-aqui', `estas-aqui--${zonaAtual.id}`]">
        Estás aqui
      </span>

      <button v-for="z in zonas" :key="z.id"
        :class="['zona', `zona--${z.id}`, { ativa: selecionada === z.id, bloqueada: z.bloqueada }]"
        :disabled="z.bloqueada" @click="escolher(z)">
        <span class="zona-icone"><img :src="icon(z.icone)" alt="" /></span>
        <strong>{{ z.nome }}</strong>
        <small>{{ z.sub }}</small>
      </button>

      <span class="aviso">{{zonas.find((z) => z.bloqueada).aviso}}</span>
    </section>

    <!-- Painel da zona -->
    <aside class="cartao painel">
      <small class="etiqueta">ZONA SELECIONADA</small>
      <h2>{{ zona.nome }}</h2>
      <p class="descricao">{{ zona.descricao }}</p>

      <div class="tags">
        <span v-for="t in zona.tags" :key="t.t" :class="['tag', `tag--${t.tipo}`]">{{ t.t }}</span>
      </div>

      <h3>Missões aqui</h3>

      <label v-for="m in zona.missoes" :key="m.id" :class="['missao', { feita: m.feita }]">
        <input type="checkbox" v-model="m.feita" class="escondido" />
        <span class="caixa">
          <img v-if="m.feita" :src="icon('check-claro')" alt="Feita" />
        </span>
        <div class="missao-texto">
          <strong>{{ m.titulo }}</strong>
          <small>{{ m.detalhe }}</small>
        </div>
        <div class="missao-pontos">
          <span class="xp"><img :src="icon('xp-lilas')" alt="" />{{ sinal(m.xp) }} XP</span>
          <span class="en"><img :src="icon('energia-laranja')" alt="" />{{ sinal(m.energia) }}</span>
        </div>
      </label>

      <button class="botao">
        Ir para a {{ zona.nome }}
        <img :src="icon('seta-claro')" alt="" class="ico" />
      </button>
    </aside>
  </div>

  <div class="lumi">
    <div class="balao">
      <small>Lumi</small>
      <p>{{ zona.lumi }}</p>
    </div>
    <img :src="img(zona.avatar)" alt="Lumi" class="mascote" />
  </div>
  </div>
</template>
