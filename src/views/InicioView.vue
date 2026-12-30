<script setup>
import { computed } from 'vue'
import { icon, img } from '../utils/assets'
import { sinal } from '../utils/formatar'
import { useJogadorStore } from '../stores/jogadorStore'
import { useMissoesStore } from '../stores/missoesStore'
import { useBemEstarStore } from '../stores/bemEstarStore'

const jogador = useJogadorStore()
const missoes = useMissoesStore()
const bemEstar = useBemEstarStore()

// imagem do Lumi conforme as missões e o humor de hoje
const avatarLumi = computed(() => {
  if (missoes.todasFeitasHoje) return 'avatar-lumi-celebrar.svg'
  if (bemEstar.humorBaixo) return 'avatar-lumi-cansado.svg'
  if (bemEstar.humorHoje === 'normal') return 'avatar-lumi-calmo.svg'
  return 'avatar-lumi.svg'
})
</script>

<template>
  <div v-if="jogador.carregado" class="pagina-inicio">
    <p class="semana">
      Semana {{ jogador.utilizador.semana }} de {{ jogador.utilizador.totalSemanas }} · época de avaliações a chegar
    </p>

    <div class="topo">
      <div>
        <h1>Olá, {{ jogador.utilizador.nome }}!</h1>
        <p class="sub">
          Tens {{ jogador.utilizador.energia }} de {{ jogador.utilizador.energiaMax }} pontos de Energia hoje. Escolhe
          bem onde os gastas.
        </p>
      </div>

      <div class="nivel">
        <div class="nivel-caixa"><small>NÍVEL</small><strong>{{ jogador.nivel }}</strong></div>
        <div class="nivel-info">
          <strong>{{ jogador.utilizador.xp }} / {{ jogador.xpObjetivo }} XP</strong>
          <progress class="barra barra--roxo-claro" :value="jogador.utilizador.xp" :max="jogador.xpObjetivo"></progress>
          <small v-if="jogador.proximoTitulo">
            {{ jogador.tituloAtual.titulo }} · faltam {{ jogador.xpEmFalta }} XP para {{ jogador.proximoTitulo.titulo }}
          </small>
          <small v-else>{{ jogador.tituloAtual.titulo }}</small>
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
            <strong>{{ jogador.utilizador.energia }}%</strong>
          </div>
          <progress class="barra barra--laranja" :value="jogador.utilizador.energia"
            :max="jogador.utilizador.energiaMax"></progress>

          <div v-for="item in jogador.metricasSemana" :key="item.nome" class="metrica">
            <div class="linha-titulo"><span>{{ item.nome }}</span><strong>{{ item.texto }}</strong></div>
            <progress :class="['barra', `barra--${item.cor}`]" :value="item.pct" max="100"></progress>
          </div>
        </section>

        <section class="cartao verde">
          <h2>Como te sentes hoje?</h2>
          <p class="pequeno">Não dá pontos, é só para ti. Ajuda o jogo a sugerir o ritmo certo.</p>
          <div class="humores">
            <button v-for="h in bemEstar.humores" :key="h.id" :class="['humor', { ativo: bemEstar.humorHoje === h.id }]"
              @click="bemEstar.registarHumor(h.id)">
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
          <span class="pequeno">{{ missoes.feitasHoje }} de {{ missoes.missoesHoje.length }} feitas</span>
        </div>

        <label v-for="m in missoes.missoesHoje" :key="m.id" :class="['missao', { feita: m.feita }]">
          <input type="checkbox" :checked="m.feita" class="escondido" @change="missoes.alternarMissao(m.id)" />
          <span class="caixa">
            <img v-if="m.feita" :src="icon('check-claro')" alt="Feita" />
          </span>
          <div class="missao-texto">
            <strong>{{ m.titulo }}</strong>
            <small>{{ m.categoria }} · {{ m.duracao }}</small>
          </div>
          <div class="missao-pontos">
            <span class="xp"><img :src="icon('xp-lilas')" alt="" class="ico-pequeno" />{{ sinal(m.xp) }} XP</span>
            <span class="en"><img :src="icon('energia-laranja')" alt="" class="ico-pequeno" />{{ sinal(m.energia) }}</span>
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
        <button v-for="a in bemEstar.atividades" :key="a.id"
          :class="['atividade', { ativa: bemEstar.atividadeEscolhida === a.id }]" @click="bemEstar.escolherAtividade(a.id)">
          <span class="icone-caixa"><img :src="icon(a.icone)" alt="" class="ico" /></span>
          <strong>{{ a.titulo }}</strong>
          <small>{{ a.efeito }}</small>
        </button>
      </section>
    </div>

    <div class="lumi">
      <div class="balao">
        <small>Lumi</small>
        <p>
          Olá, {{ jogador.utilizador.nome }}! Tens {{ missoes.porFazerHoje }} missões por fazer. Começamos pela mais
          pequena?
        </p>
      </div>
      <img :src="img(avatarLumi)" alt="Lumi" class="mascote" />
    </div>
  </div>
</template>
