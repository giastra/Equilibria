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
    cor: 'var(--verde)',
    pos: { left: '8%', top: '13%' },
    descricao: 'Silêncio e foco. Aqui o estudo individual rende mais, mas gasta mais Energia.',
    tags: [
      { t: '−20 Energia', c: '#b5652f' },
      { t: '+20 XP', c: 'var(--roxo)' },
      { t: '+ Desempenho', c: 'var(--verde)' },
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
    cor: 'var(--roxo)',
    pos: { left: '68%', top: '11%' },
    descricao: 'Trabalhar com os colegas gasta menos Energia e reforça a tua rede de suporte.',
    tags: [
      { t: '−15 Energia', c: '#b5652f' },
      { t: '+10 XP', c: 'var(--roxo)' },
      { t: '+ Rede de suporte', c: 'var(--verde)' },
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
    cor: '#b5652f',
    pos: { left: '38.6%', top: '38.6%' },
    descricao: 'Uma pausa com amigos recupera Energia e mantém a rede de suporte.',
    tags: [
      { t: '+5 Energia', c: '#b5652f' },
      { t: '+10 XP', c: 'var(--roxo)' },
      { t: '+ Rede de suporte', c: 'var(--verde)' },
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
    cor: 'var(--laranja)',
    pos: { left: '14.8%', top: '67%' },
    descricao: 'Descansar também é uma missão. Dormir bem ajuda a recuperar Energia.',
    tags: [
      { t: '+25 Energia', c: '#b5652f' },
      { t: '+ Bem-estar', c: 'var(--verde)' },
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
    cor: '#9fd8bf',
    pos: { left: '63.6%', top: '64%' },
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
  <h1>Mapa do campus</h1>
  <p class="sub">Cada zona é um tipo de atividade. Clica numa zona para ver as missões disponíveis.</p>

  <div class="grelha">
    <!-- Mapa -->
    <section class="mapa">
      <svg class="caminhos" viewBox="0 0 880 700" preserveAspectRatio="none" aria-hidden="true">
        <g stroke="#fff" stroke-width="28" stroke-linecap="round">
          <line x1="144" y1="174" x2="429" y2="352" />
          <line x1="684" y1="162" x2="429" y2="352" />
          <line x1="200" y1="552" x2="429" y2="352" />
          <line x1="429" y1="352" x2="631" y2="532" />
        </g>
      </svg>

      <span class="estas-aqui" :style="{ left: zonaAtual.pos.left, top: `calc(${zonaAtual.pos.top} - 36px)` }">
        Estás aqui
      </span>

      <button v-for="z in zonas" :key="z.id" :class="['zona', { ativa: selecionada === z.id, bloqueada: z.bloqueada }]"
        :style="{ left: z.pos.left, top: z.pos.top, '--cor': z.cor }" :disabled="z.bloqueada" @click="escolher(z)">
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
        <span v-for="t in zona.tags" :key="t.t" class="tag" :style="{ color: t.c, borderColor: t.c }">{{ t.t }}</span>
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
          <span><img :src="icon('energia-laranja')" alt="" />{{ sinal(m.energia) }}</span>
        </div>
      </label>

      <button class="botao">
        Ir para a {{ zona.nome }}
        <img :src="icon('seta-claro')" alt="" class="seta" />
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
</template>

<style scoped>
h1 {
  font-size: 40px;
  font-weight: 800;
}

.sub {
  color: var(--cinza);
  font-size: 18px;
  margin: 8px 0 40px;
}

.grelha {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 40px;
  align-items: start;
}

/* Mapa */
.mapa {
  position: relative;
  background: var(--verde-claro);
  border-radius: 32px;
  height: 700px;
  overflow: hidden;
}

.caminhos {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.estas-aqui {
  position: absolute;
  background: var(--roxo-claro);
  color: var(--azul);
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
}

.zona {
  position: absolute;
  background: #fff;
  border: 2px solid var(--cor);
  border-radius: 20px;
  padding: 16px 22px;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-family: inherit;
  color: var(--azul);
}

.zona.ativa {
  border-width: 4px;
  padding: 15px 21px;
}

.zona strong {
  font-size: 18px;
  font-weight: 800;
}

.zona small {
  color: var(--cinza);
  font-size: 12px;
}

.zona-icone {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: var(--cor);
  display: grid;
  place-items: center;
  margin-bottom: 4px;
}

.zona-icone img {
  width: 32px;
  height: 32px;
  display: block;
}

.zona.bloqueada {
  opacity: 0.55;
  cursor: not-allowed;
}

.aviso {
  position: absolute;
  left: 63.6%;
  top: 91%;
  background: var(--azul);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 14px;
  border-radius: 8px;
}

/* Painel */
.painel {
  padding: 32px;
}

.etiqueta {
  color: var(--verde);
  font-size: 12px;
  letter-spacing: 0.5px;
}

.painel h2 {
  font-size: 32px;
  margin: 8px 0 12px;
}

.descricao {
  color: var(--cinza);
  line-height: 1.5;
  margin: 0 0 16px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.tag {
  border: 1.5px solid;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 700;
}

.painel h3 {
  font-size: 16px;
  margin: 0 0 12px;
}

.escondido {
  display: none;
}

.missao {
  display: flex;
  align-items: center;
  gap: 14px;
  border: 2px solid var(--borda);
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 14px;
  cursor: pointer;
}

.missao.feita {
  background: var(--verde-claro);
  border-color: var(--verde-claro);
}

.caixa {
  width: 28px;
  height: 28px;
  border: 2px solid var(--azul);
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.caixa img {
  width: 18px;
  height: 18px;
  display: block;
}

.missao.feita .caixa {
  background: var(--verde);
  border-color: var(--verde);
}

.missao-texto {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.missao-texto small {
  color: var(--cinza);
}

.missao-pontos {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  font-size: 13px;
  color: #b5652f;
}

.missao-pontos span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.missao-pontos .xp {
  color: var(--roxo);
}

.missao-pontos img {
  width: 14px;
  height: 14px;
  display: block;
}

.botao {
  background: var(--verde);
  color: #fff;
  border: 0;
  border-radius: 999px;
  padding: 14px 24px;
  font-weight: 800;
  font-size: 16px;
  cursor: pointer;
  font-family: inherit;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.seta {
  width: 20px;
  height: 20px;
  display: block;
}

/* Lumi */
.lumi {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 32px;
}

.balao {
  background: #fff;
  border: 2px solid var(--roxo-claro);
  border-radius: 16px;
  padding: 14px 18px;
  max-width: 320px;
}

.balao small {
  color: var(--roxo);
}

.balao p {
  margin: 4px 0 0;
}

.mascote {
  height: 96px;
}
</style>