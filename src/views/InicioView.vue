<script setup>
import { ref, computed } from 'vue'
import { icon, img } from '../utils/assets'

const nome = 'Afonso'
const energia = 72
const xp = 320
const xpMax = 500

const semana = [
  { nome: 'Desempenho académico', texto: '14 / 20', pct: 70, cor: 'verde' },
  { nome: 'Rede de suporte', texto: '60%', pct: 60, cor: 'roxo' },
  { nome: 'Horas de sono (média)', texto: '6h40', pct: 70, cor: 'verde-agua' },
]

const missoes = ref([
  { id: 1, titulo: 'Aula de Engenharia de Software', detalhe: 'Tarefa · 2h', xp: 10, energia: -10, feita: true },
  { id: 2, titulo: 'Almoço com o grupo do AMA', detalhe: 'Rede de suporte · 1h', xp: 10, energia: 5, feita: true },
  { id: 3, titulo: 'Rever apontamentos de Bases de Dados', detalhe: 'Sessão de estudo · 45 min', xp: 20, energia: -15, feita: false },
  { id: 4, titulo: 'Ficha F08 de Vue', detalhe: 'Tarefa partilhada com a Clara · 1h30', xp: 10, energia: -15, feita: false },
])
const feitas = computed(() => missoes.value.filter((m) => m.feita).length)

const humores = [
  { id: 'esgotado', label: 'Esgotado', cara: '(×_×)' },
  { id: 'baixo', label: 'Em baixo', cara: '(._.)' },
  { id: 'normal', label: 'Normal', cara: '(-_-)' },
  { id: 'bem', label: 'Bem', cara: '(^_^)' },
  { id: 'otimo', label: 'Ótimo', cara: '(^o^)' },
]
const humor = ref(null)

const atividades = [
  { id: 'individual', icone: 'livro-verde', titulo: 'Estudo individual', efeito: '−20 Energia · + Desempenho' },
  { id: 'grupo', icone: 'grupo-lilas', titulo: 'Estudo em grupo', efeito: '−15 Energia · + Rede de suporte' },
  { id: 'descanso', icone: 'lua-laranja', titulo: 'Descanso', efeito: '+25 Energia · + Bem-estar' },
]
const atividade = ref('grupo')

const lumi = computed(() => {
  if (feitas.value === missoes.value.length) return 'avatar-lumi-celebrar.svg'
  if (humor.value === 'esgotado' || humor.value === 'baixo') return 'avatar-lumi-cansado.svg'
  if (humor.value === 'normal') return 'avatar-lumi-calmo.svg'
  return 'avatar-lumi.svg'
})

const sinal = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)
</script>

<template>
  <div class="pagina-inicio">
  <p class="semana">Semana 7 de 13 · época de avaliações a chegar</p>

  <div class="topo">
    <div>
      <h1>Olá, {{ nome }}!</h1>
      <p class="sub">Tens {{ energia }} de 100 pontos de Energia hoje. Escolhe bem onde os gastas.</p>
    </div>

    <div class="nivel">
      <div class="nivel-caixa"><small>NÍVEL</small><strong>4</strong></div>
      <div class="nivel-info">
        <strong>{{ xp }} / {{ xpMax }} XP</strong>
        <progress class="barra barra--roxo-claro" :value="xp" :max="xpMax"></progress>
        <small>Construtor de Hábitos · faltam {{ xpMax - xp }} XP para Navegador</small>
      </div>
    </div>
  </div>

  <div class="grelha">
    <!-- Coluna esquerda -->
    <div class="coluna">
      <section class="cartao">
        <h2>A tua semana</h2>
        <div class="linha-titulo">
          <span class="com-icone"><img :src="icon('energia-laranja')" alt="" class="ico" />Energia</span>
          <strong>80%</strong>
        </div>
        <progress class="barra barra--laranja" value="80" max="100"></progress>

        <div v-for="item in semana" :key="item.nome" class="metrica">
          <div class="linha-titulo"><span>{{ item.nome }}</span><strong>{{ item.texto }}</strong></div>
          <progress :class="['barra', `barra--${item.cor}`]" :value="item.pct" max="100"></progress>
        </div>
      </section>

      <section class="cartao verde">
        <h2>Como te sentes hoje?</h2>
        <p class="pequeno">Não dá pontos, é só para ti. Ajuda o jogo a sugerir o ritmo certo.</p>
        <div class="humores">
          <button v-for="h in humores" :key="h.id" :class="['humor', { ativo: humor === h.id }]" @click="humor = h.id">
            <span :class="['cara', `cara--${h.id}`]">{{ h.cara }}</span>
            <small>{{ h.label }}</small>
          </button>
        </div>
      </section>
    </div>

    <!-- Coluna central -->
    <section class="cartao">
      <div class="linha-titulo">
        <h2>Missões de hoje</h2>
        <span class="pequeno">{{ feitas }} de {{ missoes.length }} feitas</span>
      </div>

      <label v-for="m in missoes" :key="m.id" :class="['missao', { feita: m.feita }]">
        <input type="checkbox" v-model="m.feita" class="escondido" />
        <span class="caixa">
          <img v-if="m.feita" :src="icon('check-claro')" alt="Feita" />
        </span>
        <div class="missao-texto">
          <strong>{{ m.titulo }}</strong>
          <small>{{ m.detalhe }}</small>
        </div>
        <div class="missao-pontos">
          <span class="xp"><img :src="icon('xp-lilas')" alt="" class="ico-pequeno" />{{ sinal(m.xp) }} XP</span>
          <span class="en"><img :src="icon('energia-laranja')" alt="" class="ico-pequeno" />{{ sinal(m.energia)
            }}</span>
        </div>
      </label>

      <button class="botao">
        Começar sessão de estudo
        <img :src="icon('seta-claro')" alt="" class="ico" />
      </button>
    </section>

    <!-- Coluna direita -->
    <section class="cartao">
      <h2>Como queres passar a tarde?</h2>
      <button v-for="a in atividades" :key="a.id" :class="['atividade', { ativa: atividade === a.id }]"
        @click="atividade = a.id">
        <span class="icone-caixa"><img :src="icon(a.icone)" alt="" class="ico" /></span>
        <strong>{{ a.titulo }}</strong>
        <small>{{ a.efeito }}</small>
      </button>
    </section>
  </div>

  <div class="lumi">
    <div class="balao">
      <small>Lumi</small>
      <p>Olá, {{ nome }}! Tens {{ missoes.length - feitas }} missões por fazer. Começamos pela mais pequena?</p>
    </div>
    <img :src="img(lumi)" alt="Lumi" class="mascote" />
  </div>
  </div>
</template>
