<script setup>
import { computed, ref } from 'vue'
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

const sinal = (n) => n === 0 ? '0' : (n > 0 ? '+' : '−') + Math.abs(n)

const selecionada = ref(null)
const feitos = ref({})
const lista = computed(() => zona.value ? missoes.porZona(zona.value.id) : [])
// Mantém a escolha do estudante na zona atual. Ao mudar de zona,
// dá prioridade à primeira missão que ainda falta concluir.
const alvo = computed(() => lista.value.find(m => m.id === selecionada.value)
  ?? lista.value.find(m => !m.feitaNoMapa) ?? lista.value[0])

const planos = {
  1: [
    'Antes da aula, revê o último sumário e escreve uma dúvida.',
    'Durante a aula, regista um conceito e um exemplo de aplicação num projeto.',
    'No fim, explica o exemplo por palavras tuas e anota o que ficou por esclarecer.'
  ],
  2: [
    'Confirma com o grupo do AMA a hora e o local do almoço.',
    'Pergunta como está a correr a semana a cada pessoa.',
    'Antes de saírem, combinem quando se voltam a encontrar.'
  ],
  3: [
    '10 min · Revê as diferenças entre chave primária e chave estrangeira.',
    '20 min · Desenha as tabelas Alunos e Inscrições. Escreve um JOIN para listar as inscrições de cada aluno.',
    '15 min · Sem consultar os apontamentos, explica como incluir alunos sem inscrições. Confere a resposta.'
  ],
  4: [
    '15 min · Lê o enunciado da F08 e identifica os componentes pedidos.',
    '55 min · Implementa um componente de cada vez e testa os dados que recebe e os eventos que emite.',
    '20 min · Compara o resultado com a ficha e verifica se há erros na consola.'
  ],
  5: [
    '15 min · Percorre o M02 e escolhe três conceitos de gamificação.',
    '30 min · Resume cada conceito por palavras tuas e dá um exemplo da Equilibria, como os XP ou as zonas do mapa.',
    '15 min · Fecha o módulo e explica como uma dessas mecânicas pode motivar quem joga.'
  ],
  6: [
    'Escolhe uma hora para te deitares antes da meia-noite e prepara o despertador.',
    'Deixa a mochila pronta e ativa o modo silencioso do telemóvel.',
    'Baixa a luz e escolhe uma atividade tranquila até à hora de dormir.'
  ]
}
const passos = computed(() => planos[alvo.value?.id] ?? [
  'Define o que queres conseguir nesta sessão.',
  'Prepara o material e começa pela parte mais pequena.',
  'Confere o resultado e anota o próximo passo.'
])
</script>

<template>
  <div v-if="jogador.carregado && zona" class="mapa-equilibria">
    <h1>Mapa da Equilibria</h1>
    <p v-if="mapa.nublado" class="sub" role="status">
      Tens {{ jogador.utilizador.energia }} pontos de Energia. O nevoeiro levanta-se aos 30.
      <RouterLink to="/">Fazer uma pausa no Início</RouterLink>
    </p>
    <p v-else class="sub">Conclui todas as missões de cada zona para desbloqueares a seguinte.</p>

    <div class="grelha" :class="{ final: zona.id === 'auditorio' && !zona.total }">
      <section class="mapa" :class="{ nublado: mapa.nublado }" aria-label="Zonas do mapa">
        <svg viewBox="0 0 790 630" preserveAspectRatio="none" aria-hidden="true">
          <path d="M145 170L602 157L370 330L180 510L578 480" fill="none" stroke="white" stroke-width="28" />
        </svg>
        <button
          v-for="z in zonas" :key="z.id" type="button"
          class="zona" :class="z.id"
          :style="{ left: z.pos.left, top: z.pos.top, '--cor': z.cor }"
          :disabled="z.bloqueada" :aria-pressed="zona.id === z.id"
          :title="z.bloqueada ? 'Conclui a zona anterior para desbloquear' : z.nome" aria-controls="detalhes-zona"
          @click="mapa.escolher(z)"
        >
          <span class="icone"><img :src="icon(z.bloqueada ? 'cadeado-claro' : z.concluida ? 'check-claro' : z.id === 'auditorio' ? 'livro-claro' : z.icone)" alt="" /></span>
          <strong>{{ titulos[z.id] }}</strong>
          <small>{{ z.numero }} · {{ z.bloqueada ? 'Bloqueada' : z.concluida ? 'Concluída' : 'Estás aqui' }}</small>
        </button>
      </section>

      <aside id="detalhes-zona" aria-live="polite">
        <section class="cartao painel">
          <small class="etiqueta">ZONA SELECIONADA</small>
          <h2>{{ titulos[zona.id] }}</h2>
          <p v-if="zona.id === 'auditorio' && !zona.total">Parabéns! Completaste todas as missões e chegaste à época de exames.</p>
          <p v-else-if="zona.id === 'biblioteca'">Estuda sem distrações.<br />O foco ajuda-te a avançar, mas consome Energia.</p>
          <p v-else>{{ zona.descricao }}</p>
          <div v-if="zona.tags" class="tags">
            <span v-for="tag in zona.tags" :key="tag.t" :style="{ color: cores[tag.tipo] }">{{ tag.t }}</span>
          </div>
          <h3 v-if="zona.total">Missões aqui · {{ zona.feitas }} de {{ zona.total }}</h3>
          <div v-for="m in lista" :key="m.id" class="missao"
            :class="{ feita: m.feitaNoMapa, selecionada: alvo?.id === m.id }">
            <input type="checkbox" :aria-label="'Concluir ' + m.titulo"
              :disabled="missoes.aGuardar || !missoes.podeFazer(m.id, true)"
              :checked="!!m.feitaNoMapa"
              @change="selecionada = m.id; missoes.alternarMissao(m.id, true)" />
            <button type="button" class="escolher" :aria-pressed="alvo?.id === m.id" @click="selecionada = m.id">
              <strong>{{ m.titulo }}</strong>
              <small>{{ m.categoria }} · {{ m.duracao }}</small>
              <small v-if="alvo?.id === m.id" class="indicador">Selecionada para foco</small>
            </button>
            <span class="pontos">
              <span><img :src="icon('xp-lilas')" alt="" />{{ sinal(m.xp) }} XP</span>
              <span><img :src="icon('energia-laranja')" alt="Energia" />{{ sinal(m.energia) }}</span>
            </span>
          </div>
          <button v-if="alvo" type="button" class="botao" popovertarget="foco">
            Entrar em foco <img :src="icon('seta-claro')" alt="" />
          </button>
          <button v-if="zona.id !== mapa.zonaAtual.id" type="button" class="botao" @click="mapa.escolher(mapa.zonaAtual)">
            Voltar à zona atual
          </button>
          <section v-if="alvo" id="foco" popover class="cartao" aria-labelledby="titulo-foco">
            <small class="etiqueta">{{ alvo.categoria }} · {{ alvo.duracao }}</small>
            <h2 id="titulo-foco">{{ alvo.titulo }}</h2>
            <strong aria-live="polite">{{ passos.filter(p => feitos[alvo.id + ':' + p]).length }} de {{ passos.length }} passos</strong>
            <label v-for="p in passos" :key="alvo.id + ':' + p" class="passo">
              <input type="checkbox" v-model="feitos[alvo.id + ':' + p]" />
              <span>{{ p }}</span>
            </label>
            <small>Quando terminares, marca a tarefa no mapa.</small><br />
            <button type="button" class="botao" popovertarget="foco" popovertargetaction="hide">Voltar ao mapa</button>
          </section>
        </section>
      </aside>
        <div class="lumi">
          <div class="balao">
            <small>Lumi</small>
            <p>{{ zona.id === 'biblioteca' ? 'O estudo individual exige energia. Faz uma pausa entre tarefas.' : zona.lumi || 'Percurso concluído! Agora é tempo de descansar.' }}</p>
          </div>
          <img :src="img(zona.avatar || 'avatar-lumi-celebrar.svg')" alt="" />
        </div>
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
/* O nevoeiro fica no fundo para manter as zonas legíveis e clicáveis. */
.mapa.nublado {
  background:
    radial-gradient(ellipse 52% 28% at 20% 27%, #fff, transparent),
    radial-gradient(ellipse 70% 30% at 80% 65%, #fffffff2, transparent),
    linear-gradient(155deg, #c8d6e0, #9fb3c5);
}
.nublado svg { opacity: .48; }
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
.missao { position: relative; }
.missao.selecionada { border-color: var(--roxo); box-shadow: 0 0 0 1px var(--roxo); }
.escolher { text-align: left; padding: 0; border: 0; background: transparent; }
.escolher::after { content: ''; position: absolute; inset: 0; border-radius: 18px; }
.missao input { position: relative; z-index: 1; cursor: pointer; }
.escolher small.indicador { color: var(--roxo); font-weight: 800; }
#foco { border: none; color: inherit; width: min(460px, 92vw); max-height: 85dvh; overflow: auto; margin: auto; }
#foco h2 { font-size: 24px; margin: 8px 0 16px; }
#foco .passo { display: flex; align-items: flex-start; gap: 12px; padding: 12px; background: #f3f8f6; border-radius: 12px; margin: 8px 0; cursor: pointer; }
.passo input { flex: none; width: 19px; height: 19px; margin: 2px 0; accent-color: var(--verde); }
.passo input:checked + span { text-decoration: line-through; color: #53665e; }
#foco .botao { margin-top: 16px; }
.painel > .botao { margin-bottom: 8px; }
#foco::backdrop { background: #162c3b66; }
/* Sugestão da Lumi */
.lumi {
  display: flex;
  align-items: end;
  justify-content: flex-end;
  gap: 12px;
  align-self: start;
}
@media (width > 1080px) {
  .grelha { grid-template-rows: 710px auto; row-gap: 0; }
  #detalhes-zona { grid-column: 2; grid-row: 1 / 3; }
  .mapa {
    grid-area: 1 / 1;
    height: 100%;
  }
  .auditorio { translate: 0 70px; }
  .lumi {
    grid-area: 1 / 1;
    align-self: end;
    justify-self: end;
    position: relative;
    margin: 0 -48.5px 292px 0;
    gap: 14px;
  }
  .lumi .balao { width: 220px; font-size: 13px; }
  .grelha .lumi img { width: 74px; height: 90px; }

  .grelha.final { height: 710px; grid-template-rows: max-content 1fr; }
  .final .mapa { grid-row: 1 / 3; }
  .final #detalhes-zona { grid-row: 1; }
  .final .lumi {
    grid-area: 2 / 2;
    place-self: start;
    flex-direction: row-reverse;
    margin: 16px 0 0 26px;
    gap: 10px;
  }
  .final .balao { width: 218px; border-radius: 19px 19px 19px 0; }
}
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
  .lumi { order: 1; }
  #detalhes-zona { order: 2; }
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
