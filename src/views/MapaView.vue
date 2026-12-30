<script setup>
import { computed } from 'vue'
import { icon, img } from '../utils/assets'
import { useJogadorStore } from '../stores/jogadorStore'
import { useMissoesStore } from '../stores/missoesStore'
import { useMapaStore } from '../stores/mapaStore'

const jogador = useJogadorStore()
const missoes = useMissoesStore()
const mapa = useMapaStore()
const posicoes = {
  biblioteca: { cor: 'var(--verde)', pos: { left: '8%', top: '13%' } },
  sala: { cor: 'var(--roxo)', pos: { left: '68%', top: '11%' } },
  bar: { cor: '#b5652f', pos: { left: '38.6%', top: '38.6%' } },
  residencia: { cor: 'var(--laranja)', pos: { left: '14.8%', top: '67%' } },
  auditorio: { cor: '#9fd8bf', pos: { left: '63.6%', top: '64%' } },
}
const zonas = computed(() => mapa.zonas.map(z => ({ ...z, ...posicoes[z.id] })))
const zona = computed(() => mapa.zona)
const cores = { energia: '#b5652f', xp: 'var(--roxo)', atributo: 'var(--verde)' }
const titulos = {
  biblioteca: 'Eu e os apontamentos',
  sala: 'Juntos dá menos nó',
  bar: 'Não estás nisto só',
  residencia: 'Cérebro de pantufas',
  auditorio: 'Teste à vista!',
}

const sinal = (n) => (n > 0 ? '+' : '−') + Math.abs(n)
</script>

<template>
  <div v-if="jogador.carregado && zona" class="mapa-equilibria">
    <h1>Mapa da Equilibria</h1>
    <p class="sub">Cada zona é um tipo de atividade. Clica numa zona para ver as missões disponíveis.</p>

    <div class="grelha">
      <section class="mapa" aria-label="Zonas do mapa">
        <svg viewBox="0 0 790 630" preserveAspectRatio="none" aria-hidden="true">
          <path d="M145 170L370 330L602 157M180 510L370 330L578 480" fill="none" stroke="white" stroke-width="28" />
        </svg>
        <button
          v-for="z in zonas" :key="z.id" type="button"
          class="zona" :class="z.id"
          :style="{ left: z.pos.left, top: z.pos.top, '--cor': z.cor }"
          :disabled="z.bloqueada" :aria-pressed="zona.id === z.id"
          :title="z.aviso || z.nome" aria-controls="detalhes-zona"
          @click="mapa.escolher(z)"
        >
          <span class="icone"><img :src="icon(z.icone)" alt="" /></span>
          <strong>{{ titulos[z.id] }}</strong>
          <small>{{ z.sub }}{{ z.id === jogador.utilizador.zonaAtual ? " · Estás aqui" : "" }}</small>
        </button>
      </section>

      <aside id="detalhes-zona" aria-live="polite">
        <section class="cartao painel">
          <small class="etiqueta">ZONA SELECIONADA</small>
          <h2>{{ titulos[zona.id] }}</h2>
          <p v-if="zona.id === 'biblioteca'">Estuda sem distrações.<br />O foco ajuda-te a avançar, mas consome Energia.</p>
          <p v-else>{{ zona.descricao }}</p>
          <div class="tags">
            <span v-for="tag in zona.tags" :key="tag.t" :style="{ color: cores[tag.tipo] }">{{ tag.t }}</span>
          </div>
          <h3>Missões aqui</h3>
          <label v-for="m in missoes.porZona(zona.id)" :key="m.id" class="missao" :class="{ feita: m.feita }">
            <input :disabled="jogador.utilizador.sessoes?.some(s => s.missao === 'api-' + m.id)" :checked="m.feita" @change="missoes.alternarMissao(m.id)" type="checkbox" />
            <span><strong>{{ m.titulo }}</strong><small>{{ m.categoria }} · {{ m.duracao }}</small></span>
            <span class="pontos">
              <span><img :src="icon('xp-lilas')" alt="" />{{ sinal(m.xp) }} XP</span>
              <span><img :src="icon('energia-laranja')" alt="Energia" />{{ sinal(m.energia) }}</span>
            </span>
          </label>
          <button type="button" class="botao" popovertarget="foco">
            Entrar em foco <img :src="icon('seta-claro')" alt="" />
          </button>
          <section id="foco" popover class="cartao">
            <h2>{{ zona.sub }}</h2>
            <p v-for="m in missoes.porZona(zona.id)" :key="m.id"><strong>{{ m.titulo }}</strong><br />{{ m.categoria }} · {{ m.duracao }}</p>
            <button type="button" class="botao" popovertarget="foco" popovertargetaction="hide">Voltar ao mapa</button>
          </section>
        </section>
        <div class="lumi">
          <div class="balao">
            <small>Lumi</small>
            <p>{{ zona.id === 'biblioteca' ? 'O estudo individual exige energia. Faz uma pausa entre tarefas.' : zona.lumi }}</p>
          </div>
          <img :src="img(zona.avatar)" alt="" />
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.mapa-equilibria {
  color: #202d3e;
  line-height: 1.5;
  margin: 16px -16px 70px;
}
h1, h2, .zona strong {
  font-family: Fredoka, Nunito, sans-serif;
  font-weight: 800;
  line-height: 1.2;
}
h1 {
  font-size: clamp(34px, 4.3vw, 54px);
  text-align: center;
  letter-spacing: -1.5px;
}
.sub {
  text-align: center;
  font-size: 18px;
  margin: 22px 0 40px;
}
.grelha {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 34px;
}
/* Caminhos e zonas */
.mapa {
  position: relative;
  height: 630px;
  border-radius: 28px;
  background: radial-gradient(ellipse 32% 30% at 85% 85%, #ffffffb0, transparent), #e3f4ed;
}
.mapa svg {
  position: absolute;
  width: 100%;
  height: 100%;
}
button {
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.zona {
  position: absolute;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 8px;
  width: 130px;
  min-height: 172px;
  padding: 14px 8px;
  background: white;
  border: 2px solid var(--cor);
  border-radius: 22px;
}
.zona[aria-pressed='true'] {
  box-shadow: 0 0 0 3px var(--cor);
}
.biblioteca { width: 156px; }
.zona:disabled {
  width: 146px;
  min-height: 148px;
  opacity: .68;
  cursor: not-allowed;
}
.zona:hover:enabled { background: #fffaf4; }
.zona:focus-visible { outline: 3px dashed var(--azul); outline-offset: 7px; }
.icone {
  display: grid;
  place-items: center;
  width: 57px;
  height: 57px;
  border-radius: 18px;
  background: var(--cor);
}
.icone img { width: 28px; }
.zona strong { font-size: 18px; line-height: 1.35; }
.zona small { font-size: 12px; }
/* Missões da zona selecionada */
.etiqueta { font-size: 11px; color: var(--verde); font-weight: 700; }
h2 { font-size: 27px; margin: 16px 0; letter-spacing: -.7px; }
.painel p, h3 { font-size: 15px; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; }
.tags span {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border: 1px solid;
  border-radius: 16px;
}
h3 { margin: 18px 0; }
.missao {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 17px;
  margin-bottom: 18px;
  border: 1px solid #dfe9e6;
  border-radius: 18px;
  cursor: pointer;
  font-size: 14px;
}
.missao input { width: 28px; height: 28px; margin: 0; accent-color: var(--verde); }
.feita { background: var(--verde-claro); }
.feita strong { text-decoration: line-through; }
.missao small { display: block; margin-top: 5px; font-size: 12px; }
.pontos { font-size: 12px; color: #985222; }
.pontos span { display: flex; align-items: center; justify-content: end; gap: 4px; }
.pontos span:first-child { color: var(--roxo); }
.pontos img { width: 13px; }
.botao {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--verde);
  color: white;
  font-weight: 800;
  padding: 11px 22px;
  border: none;
  border-radius: 30px;
}
.botao img { width: 17px; }
.botao:hover { background: #19563f; }
#foco { border: none; color: inherit; max-width: 90%; }
#foco::backdrop { background: #162c3b66; }
/* Sugestão da Lumi */
.lumi { display: flex; align-items: end; gap: 18px; margin: 30px 0 0 -43px; }
.balao {
  max-width: 238px;
  padding: 13px 17px;
  border: 1px solid #a48ac8;
  border-radius: 19px 19px 0 19px;
  background: white;
  box-shadow: 0 5px 14px #48346815;
  font-size: 14px;
}
.balao small { color: var(--roxo); }
.balao p { margin: 0; }
.lumi img { width: 78px; height: 96px; object-fit: contain; object-position: bottom; }
/* Ecrãs pequenos */
@media (max-width: 1080px) {
  .grelha { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .lumi { margin: 20px 0; justify-content: end; }
}
@media (max-width: 740px) {
  .mapa-equilibria { margin: 0 -62px 36px; }
  .sub { font-size: 15px; margin: 16px auto 24px; }
  .mapa {
    height: auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 15px;
    padding: 15px;
  }
  .mapa svg { inset: 0; }
  .mapa .zona {
    position: relative;
    inset: auto !important;
    min-height: 140px;
    width: 100%;
    padding: 10px 5px;
  }
  .mapa .bar { grid-column: 1 / -1; width: 50%; justify-self: center; }
  .zona strong { font-size: 16px; }
  .icone { width: 42px; height: 42px; border-radius: 14px; }
  .painel { padding: 20px 14px; }
  .missao { padding: 12px; gap: 8px; }
  .lumi { gap: 8px; }
}
</style>
