<script setup>
import { ref, computed, onMounted } from 'vue'
import { icon, img } from '../utils/assets'

import { equilibraStore } from '@/stores/counter';

const user = equilibraStore()
const nome = computed(() => user.getName)
const energia = computed(() => user.getEnergy)
const xp = computed(() => user.getXP)
const xpMax = computed(() => 500 * (user.getLevel + 1))

onMounted(async () => {
  console.log('foi?')

  await user.loadUser(0)

  console.log('Utilizador:', user.user)
})

const semana = [
  { nome: 'Desempenho académico', texto: '14 / 20', pct: 70, cor: 'var(--verde)' },
  { nome: 'Rede de suporte', texto: '60%', pct: 60, cor: 'var(--roxo)' },
  { nome: 'Horas de sono (média)', texto: '6h40', pct: 70, cor: '#4cc59a' },
]

const missoes = ref([
  { id: 1, titulo: 'Aula de Engenharia de Software', detalhe: 'Tarefa · 2h', xp: 10, energia: -10, feita: true },
  { id: 2, titulo: 'Almoço com o grupo do AMA', detalhe: 'Rede de suporte · 1h', xp: 10, energia: 5, feita: true },
  { id: 3, titulo: 'Rever apontamentos de Bases de Dados', detalhe: 'Sessão de estudo · 45 min', xp: 20, energia: -15, feita: false },
  { id: 4, titulo: 'Ficha F08 de Vue', detalhe: 'Tarefa partilhada com a Clara · 1h30', xp: 10, energia: -15, feita: false },
])
const feitas = computed(() => missoes.value.filter((m) => m.feita).length)

const humores = [
  { id: 'esgotado', label: 'Esgotado', cara: '(×_×)', cor: '#c0392b' },
  { id: 'baixo', label: 'Em baixo', cara: '(._.)', cor: '#b5652f' },
  { id: 'normal', label: 'Normal', cara: '(-_-)', cor: '#f0a87a' },
  { id: 'bem', label: 'Bem', cara: '(^_^)', cor: '#5cc59a' },
  { id: 'otimo', label: 'Ótimo', cara: '(^o^)', cor: '#2f7d62' },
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
  <p class="semana">Semana 7 de 13 · época de avaliações a chegar</p>

  <div class="topo">
    <div>
      <h1>Olá, {{ nome }}!</h1>
      <p class="sub">Tens {{ energia }} de 100 pontos de Energia hoje. Escolhe bem onde os gastas.</p>
    </div>

    <div class="nivel">
      <div class="nivel-caixa"><small>NÍVEL</small><strong>{{ user.getLevel }}</strong></div>
      <div class="nivel-info">
        <strong>{{ xp }} / {{ xpMax }} XP</strong>
        <div class="barra">
          <div :style="{ width: (xp / (xpMax)) * 100 + '%', background: 'var(--roxo-claro)' }"></div>
        </div>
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
        <div class="barra">
          <div style="width: 80%; background: var(--laranja)"></div>
        </div>

        <div v-for="item in semana" :key="item.nome" class="metrica">
          <div class="linha-titulo"><span>{{ item.nome }}</span><strong>{{ item.texto }}</strong></div>
          <div class="barra">
            <div :style="{ width: item.pct + '%', background: item.cor }"></div>
          </div>
        </div>
      </section>

      <section class="cartao verde">
        <h2>Como te sentes hoje?</h2>
        <p class="pequeno">Não dá pontos, é só para ti. Ajuda o jogo a sugerir o ritmo certo.</p>
        <div class="humores">
          <button v-for="h in humores" :key="h.id" :class="['humor', { ativo: humor === h.id }]" @click="humor = h.id">
            <span class="cara" :style="{ background: h.cor }">{{ h.cara }}</span>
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
          <img v-if="m.feita" :src="icon('check-claro')" alt="Feita" class="ico" />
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
</template>

<style scoped>
.semana {
  color: var(--verde);
  font-size: 13px;
  margin: 0 0 8px;
}

.topo {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
}

h1 {
  font-size: 40px;
  font-weight: 800;
}

.sub {
  color: var(--cinza);
  font-size: 18px;
  margin: 8px 0 0;
}

.pequeno {
  color: var(--cinza);
  font-size: 14px;
}

.ico {
  width: 20px;
  height: 20px;
  display: block;
}

.ico-pequeno {
  width: 14px;
  height: 14px;
}

.com-icone {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}

.escondido {
  display: none;
}

.nivel {
  display: flex;
  gap: 12px;
  align-items: center;
}

.nivel-caixa {
  background: var(--roxo);
  color: #fff;
  border-radius: 12px;
  padding: 8px 14px;
  text-align: center;
  display: flex;
  flex-direction: column;
}

.nivel-caixa strong {
  font-size: 28px;
}

.nivel-info {
  min-width: 310px;
}

.nivel-info small {
  color: var(--cinza);
}

.barra {
  background: #e8efe9;
  border-radius: 999px;
  height: 8px;
  overflow: hidden;
  margin: 6px 0;
}

.barra>div {
  height: 100%;
  border-radius: 999px;
}

.grelha {
  display: grid;
  grid-template-columns: 1fr 1.2fr 1fr;
  gap: 32px;
  align-items: start;
}

.coluna {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cartao h2 {
  font-size: 22px;
  font-weight: 800;
  margin-bottom: 16px;
}

.cartao.verde {
  background: var(--verde-claro);
}

.linha-titulo {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metrica {
  margin-top: 16px;
  font-size: 14px;
}

.humores {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.humor {
  background: none;
  border: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-family: inherit;
}

.cara {
  width: 56px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 700;
  font-size: 12px;
}

.humor.ativo .cara {
  outline: 3px solid var(--roxo);
}

.missao {
  display: flex;
  align-items: center;
  gap: 16px;
  border: 2px solid var(--borda);
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 16px;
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

.missao.feita .caixa {
  background: var(--verde);
  border-color: var(--verde);
}

.missao-texto {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 4px;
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
  color: var(--cinza);
}

.missao-pontos span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.missao-pontos .xp {
  color: var(--roxo);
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
}

.atividade {
  width: 100%;
  text-align: left;
  background: #fff;
  border: 2px solid var(--borda);
  border-radius: 18px;
  padding: 20px;
  margin-top: 16px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: inherit;
  color: inherit;
}

.atividade.ativa {
  border: 3px solid var(--roxo);
  background: var(--verde-claro);
}

.atividade small {
  color: var(--cinza);
}

.icone-caixa {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--creme);
  display: grid;
  place-items: center;
  margin-bottom: 8px;
}

.icone-caixa .ico {
  width: 24px;
  height: 24px;
}

.lumi {
  display: flex;
  align-items: flex-end;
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