<template>
  <div v-if="jogador.carregado" class="inicio" :class="{ nublado }">

    <!-- CABEÇALHO -->

    <div class="topo">
      <h1 v-if="nublado">Hoje está a ser pesado, {{ nome }}.</h1>
      <h1 v-else>Olá, {{ nome }}!</h1>

      <!-- Nível e experiência -->

      <div class="nivel">
        <div class="nivel-caixa">
          <small>NÍVEL</small>
          <strong>{{ nivel }}</strong>
        </div>

        <div class="nivel-info">
          <strong>{{ xp }} / {{ xpMax }} XP</strong>

          <div
            class="barra"
            role="progressbar"
            aria-label="Experiência do nível"
            :aria-valuenow="xp"
            aria-valuemin="0"
            :aria-valuemax="xpMax"
          >
            <div
              class="progresso"
              :style="{ width: (xp / xpMax) * 100 + '%' }"
            ></div>
          </div>

          <small>
            {{ jogador.tituloAtual?.titulo }}
            <span v-if="jogador.proximoTitulo"> · faltam {{ jogador.xpEmFalta }} XP para {{ jogador.proximoTitulo.titulo }}</span>
          </small>
        </div>
      </div>
    </div>

    <!-- INFORMAÇÃO CENTRAL -->

    <div class="info-central">
      <p class="semana">
        Semana {{ jogador.utilizador.semana }} de {{ jogador.utilizador.totalSemanas }}
        <br />
        época de avaliações a chegar
      </p>

      <p class="sub">
        Tens {{ energia }} de {{ jogador.utilizador.energiaMax }} pontos de Energia hoje.
      <span v-if="nublado"> Descansar agora também conta como progresso.</span>
      </p>
      <button v-if="nublado" class="acao-pausa" @click="abrirPausa">Fazer uma pausa de 5 minutos →</button>
    </div>

    <!-- GRELHA PRINCIPAL -->

    <div class="grelha">

      <!-- COLUNA ESQUERDA -->

      <div class="coluna">
        <section v-if="nublado" class="cartao dia">
          <h2>O teu dia</h2>
          <div class="alerta">
            <div class="dados"><span>Energia</span><strong>{{ energia }} / {{ jogador.utilizador.energiaMax }}</strong></div>
            <div class="barra"><span :style="{ width: energia / jogador.utilizador.energiaMax * 100 + '%', background: 'currentColor' }"></span></div>
          </div>
          <div v-for="item in jogador.metricasSemana" :key="item.nome">
            <div class="dados"><span>{{ item.nome }}</span><strong>{{ item.texto }}</strong></div>
            <div class="barra"><span :style="{ width: Math.min(100, item.pct) + '%', background: 'var(--' + item.cor + ')' }"></span></div>
          </div>
        </section>

        <!-- Registo emocional -->

        <section class="cartao verde">
          <h2>Como te sentes hoje?</h2>

          <p class="pequeno">
            Não dá pontos, é só para ti. Ajuda o jogo a
            sugerir o ritmo certo.
          </p>

          <div class="humores">
            <button
              v-for="h in humores"
              :key="h.id"
              :class="['humor', { ativo: humor === h.id }]"
              :aria-pressed="humor === h.id"
              @click="humor = h.id"
            >
              <span
                class="cara"
                :style="{ background: h.cor }"
              >

                <!-- Expressões da Lumi -->

                <svg viewBox="0 0 40 40" aria-hidden="true">

                  <!-- Rosto -->
                  <circle
                    cx="20"
                    cy="21"
                    r="17"
                    fill="#f3c9a7"
                  />

                  <!-- Cabelo -->
                  <path
                    fill="#202d40"
                    d="M3 20C2 8 11 3 20 3S38 9 37 21Q34 14 25 13L26 17Q15 9 3 20"
                  />

                  <!-- Detalhe verde -->
                  <path
                    d="M19 6q6 0 4 4q-1 2-4 0"
                    fill="none"
                    stroke="#61c9a0"
                    stroke-width="1.5"
                  />

                  <!-- Bochechas -->
                  <g fill="#e69a81" opacity=".6">
                    <ellipse cx="10" cy="26" rx="3" ry="2" />
                    <ellipse cx="30" cy="26" rx="3" ry="2" />
                  </g>

                  <!-- Olhos e boca -->
                  <g
                    stroke="#202d40"
                    stroke-width="2"
                    stroke-linecap="round"
                    fill="none"
                  >
                    <path
                      v-if="h.id === 'esgotado'"
                      d="M11 20l5 3m-5 0 5-3m8 0 5 3m-5 0 5-3"
                    />

                    <path
                      v-else-if="h.id === 'otimo'"
                      d="M11 22q3-5 6 0m6 0q3-5 6 0"
                    />

                    <g v-else>
                      <circle cx="14" cy="22" r="1" fill="#202d40" />
                      <circle cx="26" cy="22" r="1" fill="#202d40" />
                    </g>

                    <path
                      v-if="h.id === 'baixo'"
                      d="M16 31q4-6 8 0M11 19l5-2m8 0 5 2"
                    />

                    <ellipse
                      v-else-if="h.id === 'esgotado'"
                      cx="20"
                      cy="30"
                      rx="2"
                      ry="3"
                      fill="#202d40"
                    />

                    <path
                      v-else-if="h.id === 'normal'"
                      d="M17 29h6"
                    />

                    <path
                      v-else-if="h.id === 'bem'"
                      d="M16 28q4 5 8 0"
                    />

                    <path
                      v-else
                      d="M15 28h10q-5 9-10 0"
                      fill="#202d40"
                    />
                  </g>
                </svg>
              </span>

              <small>{{ h.label }}</small>
            </button>
          </div>
        </section>

        <!-- Personagem Lumi -->

        <div class="lumi">
          <div class="balao" aria-live="polite">
            <small>Lumi</small>

            <transition name="mensagem" mode="out-in">
              <p :key="mensagem">
                Olá, {{ nome }}! {{ mensagem }}
              </p>
            </transition>
          </div>

          <img
            :key="lumi"
            :src="img(lumi)"
            alt="Lumi"
            class="mascote"
          />
        </div>
      </div>

      <!-- COLUNA CENTRAL -->

      <section class="cartao missoes">
        <div class="linha-titulo">
          <h2>Missões de hoje</h2>
          <button v-if="!rascunho" ref="botaoEditar" type="button" class="editar" @click="editarMissoes">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4"/>
            </svg>
            Editar
          </button>
        </div>
        <p v-if="aviso" role="alert" class="aviso">{{ aviso }}</p>

        <form v-if="rascunho" ref="editor" class="editor" @submit.prevent="guardarMissoes" @keydown.esc.prevent="fecharEditor">
          <p class="pequeno">Ao guardar, cada nova missão recebe XP e uma variação de energia por sorteio.</p>
          <fieldset v-for="(m, i) in rascunho" :key="m.id" class="linha-edicao">
            <legend>Missão {{ i + 1 }}</legend>
            <label>Título
              <input v-model="m.titulo" required maxlength="100" placeholder="Ex. Rever apontamentos" />
            </label>
            <label>Detalhes (opcional)
              <input v-model="m.detalhe" maxlength="120" placeholder="Ex. Estudo individual · 30 min" />
            </label>
            <div class="acoes">
              <small v-if="m.xp != null">{{ sinal(m.xp) }} XP · {{ sinal(m.energia) }} energia</small>
              <small v-else>Nova missão</small>
              <button type="button" class="remover" :aria-label="'Remover missão ' + (i + 1)" @click="rascunho.splice(i, 1)">Remover</button>
            </div>
          </fieldset>
          <p v-if="!rascunho.length" class="pequeno">Se guardares agora, a lista ficará vazia.</p>
          <button class="adicionar" type="button" @click="adicionarMissao">+ Adicionar missão</button>
          <div class="acoes">
            <button type="button" class="cancelar" @click="fecharEditor">Cancelar</button>
            <button class="botao" type="submit" :disabled="rascunho.some(m => !m.titulo.trim())">Guardar</button>
          </div>
        </form>

        <template v-else>
        <p v-if="!missoes.length" class="pequeno">Ainda não tens missões.</p>
        <button v-if="!missoes.length" class="adicionar" type="button" @click="editarMissoes">+ Adicionar missão</button>
        <div v-else class="resumo">

          <span class="pequeno" aria-live="polite">
            {{ feitas }} de {{ missoes.length }} feitas
          </span>
        </div>

        <!-- Barra de progresso diário -->

        <div
          v-if="missoes.length" class="barra-missoes"
          role="progressbar"
          aria-label="Progresso das missões diárias"
          :aria-valuenow="progressoMissoes"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="progresso-missoes"
            :style="{ width: progressoMissoes + '%' }"
          ></div>
        </div>

        <!-- Lista das missões -->

        <label
          v-for="m in missoes"
          :key="m.id"
          :class="['missao', { feita: m.feita }]"
        >
          <input
            type="checkbox"
            :checked="m.feita"
            @change="alternar(m)"
            :disabled="!m.feita && !m.premiada && m.origem && (tarefas.aGuardar || bloqueada(m))"
            class="escondido"
          />

          <span class="caixa">
            <img
              v-if="m.feita"
              :src="icon('check-claro')"
              alt=""
              class="ico"
            />
          </span>

          <span class="missao-texto">
            <strong>{{ m.titulo }}</strong>
            <small v-if="m.detalhe">{{ m.detalhe }}</small>
            <small v-if="!m.premiada && !m.feita && bloqueada(m)">Conclui a zona anterior no mapa.</small>
          </span>

          <span class="missao-pontos" :class="{ recompensa: m.premiada }">
            <small v-if="m.premiada">Recompensa recebida</small>
            <span class="xp">
              <img
                :src="icon('xp-lilas')"
                alt=""
                class="ico-pequeno"
              />
              {{ sinal(m.xp) }} XP
            </span>

            <span class="en">
              <img
                :src="icon('energia-laranja')"
                alt=""
                class="ico-pequeno"
              />
              {{ sinal(m.energia) }}
            </span>
          </span>
        </label>

        </template>
      </section>

      <Sessoes :missoes="missoesDisponiveis" :humor="humor" :a-editar="!!rascunho" @revisao-concluida="m => m.feita = true" />
    </div>

    <dialog ref="dialogoPausa" class="pausa-nuvem" aria-labelledby="titulo-pausa" @cancel.prevent="fecharPausa">
      <template v-if="fasePausa === 'apoio'">
        <img :src="icon('coracao-verde')" width="32" alt="" />
        <h2 id="titulo-pausa">Podes ficar só aqui</h2>
        <p>Se hoje te custa até começar, tudo bem. Estas ideias são opcionais. Não tens de cumprir mais uma lista.</p>
        <div class="apoio"><strong>Se estás sem forças</strong>Podes encostar as costas e deixar as mãos descansar no colo. Fica assim o tempo que te apetecer.</div>
        <div class="apoio"><strong>Se tens a cabeça cheia</strong>Experimenta pousar o olhar num objeto perto de ti. Repara só na cor ou na forma, sem pressa.</div>
        <div class="apoio"><strong>Se as tarefas te pesam</strong>Podes deixar a decisão para mais tarde. Quando voltares, abrir os apontamentos já pode ser o primeiro passo.</div>
        <details class="apoio">
          <summary style="cursor: pointer; font-weight: bold">Se quiseres falar com alguém</summary>
          <p>Uma mensagem pode ser tão simples como «Hoje estou em baixo. Fazes-me companhia um bocadinho?»</p>
          <p>Também podes falar com o Gabinete de Apoio ao Estudante da tua faculdade ou <a href="https://www.sns24.gov.pt/" target="_blank" rel="noopener noreferrer">consultar o SNS 24 ↗</a>.</p>
        </details>
        <button @click="fasePausa = 'convite'">Voltar à pausa</button>
      </template>
      <template v-else>
        <small class="rotulo">PAUSA CONSCIENTE · POMODORO</small>
        <div class="relogio" :style="{ '--tempo': segundosPausa / 3 + '%' }">
          <div>
            <strong role="timer">{{ tempoPausa }}</strong>
            <small>{{ fasePausa === 'ativa' ? 'inspira… expira…' : 'respira devagar' }}</small>
          </div>
        </div>
        <div aria-live="polite">
          <template v-if="fasePausa === 'convite'">
            <h2 id="titulo-pausa">Fazes uma pausa de 5 minutos?</h2>
            <p>Levanta-te, bebe água ou respira fundo. No fim, recuperas 25 pontos de Energia e ganhas 10 XP.</p>
            <button @click="iniciarPausa">Começar pausa →</button>
            <div class="apoio">
              <strong>Até uma pausa parece dar trabalho?</strong>
              <p>Há pequenas coisas que podes experimentar sem sair daí.</p>
              <button class="discreto" @click="fasePausa = 'apoio'">Ver sugestões e apoio →</button>
            </div>
            <button class="discreto" @click="fecharPausa">Começar mesmo assim</button>
          </template>
          <template v-else-if="fasePausa === 'ativa'">
            <h2 id="titulo-pausa">Pausa em curso</h2>
            <p>Afasta-te do ecrã. <span v-if="prototipo">No protótipo, 1 segundo equivale a 1 minuto.</span></p>
            <button class="discreto" @click="fecharPausa">Cancelar pausa</button>
          </template>
          <h2 v-else-if="fasePausa === 'guardar'" id="titulo-pausa">A guardar a pausa…</h2>
          <template v-else-if="fasePausa === 'erro'">
            <h2 id="titulo-pausa">Não foi possível guardar a pausa</h2>
            <button @click="terminarPausa">Tentar novamente</button>
            <button class="discreto" @click="fecharPausa">Fechar</button>
          </template>
          <template v-else>
            <h2 id="titulo-pausa">Pausa concluída!</h2>
            <p>+25 Energia · +10 XP</p>
            <button @click="fecharPausa">Voltar ao início →</button>
          </template>
        </div>
      </template>
    </dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { icon, img } from '../utils/assets'
import Sessoes from '../components/Sessoes.vue'
import { useJogadorStore } from '../stores/jogadorStore'
import { useMissoesStore } from '../stores/missoesStore'
import { useMapaStore } from '../stores/mapaStore'
import { useBemEstarStore } from '../stores/bemEstarStore'

const jogador = useJogadorStore()
const tarefas = useMissoesStore()
const bemEstar = useBemEstarStore()
const nome = computed(() => jogador.utilizador?.nome)
const energia = computed(() => jogador.utilizador?.energia)

// O Pinia atualiza o ecrã após uma missão ou pausa, sem recarregar a página.
const mapa = useMapaStore()
const nublado = computed(() => mapa.nublado)

// Em desenvolvimento, cada segundo representa um minuto. Na versão publicada são 5 minutos reais.
const prototipo = import.meta.env.DEV
const dialogoPausa = ref(null)
const fasePausa = ref('convite')
const segundosPausa = ref(300)
const tempoPausa = computed(() => {
  const minutos = Math.floor(segundosPausa.value / 60)
  const segundos = segundosPausa.value % 60
  return String(minutos).padStart(2, '0') + ':' + String(segundos).padStart(2, '0')
})
let intervaloPausa

function abrirPausa() {
  if (!nublado.value || !dialogoPausa.value || dialogoPausa.value.open) return
  fasePausa.value = 'convite'
  segundosPausa.value = 300
  dialogoPausa.value.showModal()
}

function fecharPausa() {
  if (fasePausa.value === 'guardar') return
  clearInterval(intervaloPausa)
  dialogoPausa.value?.close()
  fasePausa.value = 'convite'
}

// Se uma sessão baixar a Energia, espera pelo fecho do respetivo diálogo.
watch([nublado, dialogoPausa], ([baixa, dialogo], anterior, limpar) => {
  if (!dialogo) return
  if (!baixa) {
    if (fasePausa.value !== 'fim') fecharPausa()
    return
  }
  const outro = document.querySelector('dialog[open]')
  if (outro && outro !== dialogo) {
    outro.addEventListener('close', abrirPausa, { once: true })
    limpar(() => outro.removeEventListener('close', abrirPausa))
  } else abrirPausa()
}, { flush: 'post' })

function iniciarPausa() {
  if (fasePausa.value !== 'convite') return
  fasePausa.value = 'ativa'
  const passo = prototipo ? 60 : 1
  const fim = Date.now() + 300000 / passo
  intervaloPausa = setInterval(() => {
    segundosPausa.value = Math.max(0, Math.ceil((fim - Date.now()) / 1000) * passo)
    if (segundosPausa.value === 0) {
      clearInterval(intervaloPausa)
      terminarPausa()
    }
  }, 200)
}

async function terminarPausa() {
  if (fasePausa.value !== 'ativa' && fasePausa.value !== 'erro') return
  fasePausa.value = 'guardar'
  const antes = energia.value
  await jogador.aplicarEfeitos({ xp: 10, energia: 25 })
  // O jogador pode recuperar Energia suficiente para sair do modo nublado.
  // Mostramos o resultado antes de deixar o diálogo fechar.
  fasePausa.value = energia.value > antes ? 'fim' : 'erro'
}

onBeforeUnmount(() => clearInterval(intervaloPausa))

const xp = computed(() => jogador.utilizador?.xp)
const nivel = computed(() => jogador.nivel)
const xpMax = computed(() => jogador.xpObjetivo)

// Mantém as edições locais e usa as missões de hoje como lista inicial.
const chaveMissoes = 'equilibria:missoes:0:v1'
const aviso = ref('')
const missoes = ref([])
let personalizadas = false
try {
  const lista = JSON.parse(localStorage.getItem(chaveMissoes))
  if (Array.isArray(lista)) {
    personalizadas = true
    missoes.value = lista.map(m => ({ ...m, chave: m.chave ?? crypto.randomUUID() }))
  }
} catch {
  aviso.value = 'Não foi possível ler as missões guardadas neste navegador.'
}

watch(missoes, lista => {
  try {
    localStorage.setItem(chaveMissoes, JSON.stringify(lista))
    aviso.value = ''
  } catch {
    aviso.value = 'Não foi possível guardar as missões.'
  }
}, { deep: true })

watch(() => tarefas.missoesHoje, lista => {
  if (!personalizadas && lista.length) {
    personalizadas = true
    missoes.value = lista.map(m => ({
      ...m, id: Number(m.id), origem: m.id, chave: 'api-' + m.id,
      detalhe: m.categoria + ' · ' + m.duracao
    }))
  }
  for (const m of missoes.value) {
    // Reconhece também as missões guardadas antes da integração com a API.
    const original = lista.find(t => t.id === m.origem ||
      (!m.origem && Number(t.id) === m.id && t.titulo === m.titulo))
    if (original && !m.origem && !m.premiada) m.origem = original.id
    if (original && !m.premiada) m.feita = original.feita
  }
}, { immediate: true, deep: true })

function bloqueada(m) {
  return m.origem && !tarefas.podeFazer(m.origem)
}

const missoesDisponiveis = computed(() =>
  missoes.value.filter(m => !m.feita && (m.premiada || !bloqueada(m)))
)

async function alternar(m) {
  // A lista diária pode mudar sem repetir os efeitos da missão no mapa.
  if (m.origem && m.feita) m.premiada = true
  if (!m.origem || m.premiada) {
    m.feita = !m.feita
    return
  }
  await tarefas.alternarMissao(m.origem)
}

watch([() => jogador.utilizador?.sessoes, missoes], ([registos]) => {
  if (Array.isArray(registos)) {

    for (const missao of missoes.value) {
      for (const registo of registos) {

        if (registo.missao === missao.chave) {
          if (!missao.premiada) {
            concluirMissao(missao.id, registo.xp, registo.energia)
          }
          break
        }

      }
    }

  }
}, { immediate: true })

/* Marca a missão como concluída e atualiza os pontos e a energia */
function concluirMissao(id, pontos, custo) {
  for (const missao of missoes.value) {
    if (missao.id === id) {
      missao.feita = true
      missao.premiada = true
      missao.xp = pontos
      missao.energia = custo
      break
    }
  }
}

/* Guarda uma cópia das missões para permitir cancelar a edição */
const rascunho = ref(null)

/* Guarda a referência ao elemento de edição*/
const editor = ref(null)


/* Guarda a referência ao botão Editar */
const botaoEditar = ref(null)

let proximoId = 1

/* Abre o editor de missões */
async function editarMissoes() {
  /* Cria uma lista temporária e recalcula o próximo ID */
  rascunho.value = []
  proximoId = 1

  /* Copia as missões existentes para o rascunho */
  for (const missao of missoes.value) {
    rascunho.value.push({ ...missao })

    /* Calcula o próximo ID disponível */
    if (missao.id >= proximoId) {
      proximoId = missao.id + 1
    }
  }

  /* Se não existirem missões, adiciona uma vazia */
  if (rascunho.value.length === 0) {
    await adicionarMissao()
    return
  }

  /* Espera que o Vue atualize a página */
  await nextTick()

  /* Coloca o cursor no primeiro campo de edição */
  if (editor.value) {
    const campo = editor.value.querySelector('input')

    if (campo) {
      campo.focus()
    }
  }
}

/* Adiciona uma nova missão */
async function adicionarMissao() {

  /* Adiciona uma missão vazia ao rascunho */
  rascunho.value.push({
    id: proximoId,
    chave: crypto.randomUUID(),
    titulo: '',
    detalhe: '',
    feita: false
  })

  proximoId++

  /* Espera que o Vue atualize a página */
  await nextTick()

  /* Coloca o cursor na última missão adicionada */
  if (editor.value) {
    const campo = editor.value.querySelector('.linha-edicao:last-of-type input')

    if (campo) {
      campo.focus()
    }
  }
}

/* Fecha o editor */
async function fecharEditor() {

  /* Elimina o rascunho */
  rascunho.value = null

  /* Espera que o Vue atualize a página */
  await nextTick()

  /* Devolve o foco ao botão Editar */
  if (botaoEditar.value) {
    botaoEditar.value.focus()
  }
}



/* Escolhe uma posição aleatória no array e devolve o valor
correspondente para atribuir XP ou energia às missões */

function sortear(opcoes) {
  const posicao = Math.floor(Math.random() * opcoes.length)
  return opcoes[posicao]
}



function guardarMissoes() {
  // Se algum título estiver vazio, mantém o editor aberto
  for (const missao of rascunho.value) {
    if (missao.titulo.trim() === '') {
      return
    }
  }

  const lista = []

  for (const missao of rascunho.value) {
    // Trabalha numa cópia para preservar o rascunho
    const copia = { ...missao }
    copia.titulo = copia.titulo.trim()
    copia.detalhe = copia.detalhe.trim()

    // Sorteia apenas os valores que faltam
    if (copia.xp == null) {
      copia.xp = sortear([5, 10, 15, 20, 25])
    }

    if (copia.energia == null) {
      copia.energia = sortear([-20, -15, -10, -5, 5, 10])
    }

    lista.push(copia)
  }

  personalizadas = true
  missoes.value = lista
  fecharEditor()
}

/* Número de missões concluídas (basicamente é criada uma uma constante chamada feitas que filtra
automaticamente as selecionadas como feitas de todas as missões )*/
const feitas = computed(() =>
  missoes.value.filter((missao) => missao.feita).length
)

/* Número de missões concluídas (basicamente é criada uma constante chamada pendentes que filtra
automaticamente as que não foram selecionadas como "por fazer " de todas as missões )*/

const pendentes = computed(() =>
  missoes.value.length - feitas.value
)

/* Calcula automaticamente a percentagem de missões
concluídas, dividindo o número de missões feitas pelo
total de missões e multiplicando por 100.
Se não existirem missões, devolve 0. */

const progressoMissoes = computed(() => {
  if (missoes.value.length === 0) return 0

  return Math.round(
    (feitas.value / missoes.value.length) * 100
  )
})

/* parte emocional */

const humores = [
  {
    id: 'esgotado',
    label: 'Esgotado',
    cor: '#c0392b',
  },
  {
    id: 'baixo',
    label: 'Em baixo',
    cor: '#b5652f',
  },
  {
    id: 'normal',
    label: 'Normal',
    cor: '#f0a87a',
  },
  {
    id: 'bem',
    label: 'Bem',
    cor: '#5cc59a',
  },
  {
    id: 'otimo',
    label: 'Ótimo',
    cor: '#2f7d62',
  },
]

const humor = computed({
  get: () => bemEstar.humorHoje,
  set: valor => bemEstar.registarHumor(valor)
})

// MENSAGENS DA LUMI
// =========================

const mensagem = computed(() => {
  if (nublado.value) {
    return fasePausa.value === 'ativa'
      ? 'Isso, respira comigo. Vamos fazer uma pausa.'
      : 'Tens menos de 30 pontos de Energia. O nevoeiro no mapa lembra-te de descansar.'
  }
  if (!missoes.value.length){
    return 'Queres adicionar a primeira missão do dia?'
  }
  if(pendentes.value === 0) {
    return 'Completaste todas as missões de hoje! Agora aproveita para descansar.'
  }

  switch (humor.value) {
    case 'esgotado':
      return 'Hoje podemos ir com calma. Que tal fazeres uma pequena pausa?'

    case 'baixo':
      return 'Não precisas de fazer tudo hoje. Vamos dar um passo de cada vez.'

    case 'normal':
      return 'Que tal começarmos pela missão mais pequena?'

    case 'bem':
      return 'Que bom saber que te sentes bem! Vamos aproveitar essa energia?'

    case 'otimo':
      return 'Estás com ótima disposição! Preparado para um novo desafio?'

    default:
      if (pendentes.value === 1) {
        return 'Só falta uma missão. Vamos a isso?'
      }

      return `Tens ${pendentes.value} missões por fazer. Começamos pela mais pequena?`
  }
})


// Expressão da personagem
const lumi = computed(() => {
  if (nublado.value) return fasePausa.value === 'ativa' ? 'avatar-lumi-calmo.svg' : 'avatar-lumi-cansado.svg'
  if (missoes.value.length && pendentes.value === 0)
    return 'avatar-lumi-celebrar.svg'

  if (humor.value === 'esgotado' || humor.value === 'baixo')
    return 'avatar-lumi-cansado.svg'

  if (humor.value === 'normal')
    return 'avatar-lumi-calmo.svg'

  if (humor.value === 'otimo')
    return 'avatar-lumi-celebrar.svg'

  return 'avatar-lumi.svg'
})


/* Apresenta os valores de XP e energia com o respetivo sinal */
function sinal(n) {
  if (n > 0) {
    return '+' + n
  } else {
    return String(n)
  }
}

</script>

<style scoped>
/* Início com Energia baixa */
:global(body:has(.inicio.nublado)) {
  background: radial-gradient(ellipse at 30% 20%, #fff, transparent 48%), #e9edf3;
}
:global(body:has(.inicio.nublado) .navbar .energia) { background: #b83e31; color: white; }
:global(body:has(.inicio.nublado) .navbar .energia img) { filter: brightness(0) invert(1); }
.nublado .topo, .nublado .grelha > section, .nublado .coluna > section { filter: saturate(.55); }
.nublado .topo { flex-wrap: wrap; gap: 18px; }
.nublado .topo h1 { font-size: clamp(26px, 3vw, 40px); }
.nublado .info-central { gap: 12px; }
.nublado .dia { display: grid; gap: 14px; }
.dia .dados { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }
.dia .barra { width: 100%; margin-top: 6px; }
.dia .barra span { display: block; height: 100%; border-radius: inherit; }
.dia .alerta { color: #a13a2b; font-weight: 800; }
.pausa-nuvem {
  width: min(460px, 92vw); max-height: 92dvh; overflow: auto; margin: auto;
  padding: clamp(18px, 3vw, 30px); border: none; border-radius: 28px;
  background: white; color: #202d40; text-align: center; line-height: 1.5;
  box-shadow: 0 16px 42px #23325130;
}
.pausa-nuvem::backdrop {
  background: radial-gradient(ellipse at 30% 30%, #fff9, transparent 55%),
    radial-gradient(ellipse at 85% 70%, #f9fcffb0, transparent 48%), #dfe5ef91;
  backdrop-filter: saturate(.45);
}
.pausa-nuvem h2 { font-size: 23px; margin: 14px 0; }
.pausa-nuvem .rotulo { color: #64518e; font-size: 12px; letter-spacing: .06em; }
.relogio {
  width: clamp(126px, 23vh, 180px); aspect-ratio: 1; border-radius: 50%;
  margin: 14px auto; display: grid; place-items: center;
  background: conic-gradient(#b5a2da var(--tempo), #eef0f6 0);
}
.relogio > div { background: white; border-radius: 50%; width: 84%; aspect-ratio: 1; display: grid; align-content: center; }
.relogio strong { font: 800 clamp(28px, 5vh, 42px)/1.2 Fredoka, sans-serif; font-variant-numeric: tabular-nums; }
.relogio small { font-size: 12px; }
.inicio .acao-pausa, .pausa-nuvem button {
  font: inherit; font-weight: 800; border: 0; padding: 11px 20px; border-radius: 30px;
  background: #246f57; color: white; cursor: pointer;
}
.pausa-nuvem button { margin-top: 14px; }
.pausa-nuvem .discreto { color: #215e4b; background: transparent; padding: 8px; }
.pausa-nuvem button:hover, .inicio .acao-pausa:hover { background: #184b3d; color: white; }
.pausa-nuvem .apoio { text-align: left; background: #e6f3ec; padding: 15px; border-radius: 15px; margin-top: 14px; font-size: 14px; }
.apoio strong { display: block; margin-bottom: 5px; font-size: 16px; }
.apoio a { color: #185541; }
@media (min-width: 1120px) {
  .nublado:has(.pausa-nuvem[open]) .lumi { position: fixed; left: 4vw; top: 50%; transform: translateY(-50%); width: min(29vw, 350px); margin: 0; }
  .pausa-nuvem:open::backdrop { mask-image: radial-gradient(ellipse 32vw 210px at 16% 50%, transparent 42%, black 92%); }
}
@media (max-width: 960px) {
  .inicio.nublado .grelha { grid-template-columns: 1fr; }
  .inicio.nublado .topo { padding: 0; }
}

.inicio {
  margin: 0 -46px;
  padding-top: 8px;
  padding-bottom: 40px;
  color: #202d40;
}

p {
  margin: 0;
}

h1 {
  margin: 0;
  font-size: clamp(36px, 3.8vw, 48px);
  line-height: 1.15;
  letter-spacing: -0.035em;
  font-weight: 800;
}

h2 {
  margin: 0;
  font-size: 20px;
  line-height: 1.35;
  font-weight: 800;
}

button {
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  font: inherit;
  color: inherit;
}

.cartao {
  padding: 26px;
  border-radius: 24px;
  background: #fff;
}

.pequeno,
.missao-texto small,
.atividade small {
  color: #505962;
  font-size: 14px;
  line-height: 1.5;
}

/* =========================
   CABEÇALHO
========================= */

.topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
  padding: 0 40px;
  margin-bottom: 32px;
}

/* =========================
   INFORMAÇÃO CENTRAL
========================= */

.info-central {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 8px;
  width: 100%;
  margin-bottom: 32px;
}

.semana {
  color: var(--verde);
  font-weight: 800;
  font-size: 19px;
  line-height: 1.4;
}

.sub {
  color: #505962;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
}

/* =========================
   NÍVEL E EXPERIÊNCIA
========================= */

.nivel {
  display: flex;
  align-items: center;
  gap: 16px;
}

.nivel-caixa {
  background: #735a9b;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 74px;
  height: 74px;
  border-radius: 18px;
  flex-shrink: 0;
}

.nivel-caixa small {
  font-size: 15px;
  font-weight: 600;
}

.nivel-caixa strong {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
}

.nivel-info {
  min-width: 0;
}

.nivel-info strong {
  font-size: 17px;
  font-weight: 800;
}

.nivel-info small {
  display: block;
  font-size: 12px;
  color: #505962;
  line-height: 1.4;
}

.barra {
  margin: 9px 0 7px;
  background: var(--verde-claro);
  width: 100%;
  max-width: 300px;
  height: 12px;
  border-radius: 20px;
  overflow: hidden;
}

.progresso {
  height: 100%;
  border-radius: 20px;
  background: var(--roxo-claro);
  transition: width 0.4s ease;
}

/* =========================
   GRELHA PRINCIPAL
========================= */

.grelha {
  display: grid;
  grid-template-columns: 1.05fr 1.3fr 0.85fr;
  gap: 22px;
  align-items: start;
  width: 100%;
  margin: 0 auto;
}

.grelha > * {
  min-width: 0;
}

.coluna {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* =========================
   REGISTO EMOCIONAL
========================= */

.verde {
  background: var(--verde-claro);
}

.verde p {
  margin: 15px 0 22px;
}

.humores {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 6px;
}

.humor {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  flex: 1;
  min-width: 0;
}

.cara {
  display: grid;
  place-items: center;
  width: 100%;
  max-width: 54px;
  height: 48px;
  border-radius: 15px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.cara svg {
  width: 38px;
  max-width: 90%;
}

.humor small {
  font-size: 12px;
  font-weight: 600;
  text-align: center;
}

.humor:hover .cara {
  transform: translateY(-4px);
  box-shadow: 0 5px 10px #202d4018;
}

.humor.ativo .cara {
  outline: 3px solid #735a9b;
  outline-offset: 3px;
  transform: translateY(-3px);
}

.humor.ativo small {
  color: #735a9b;
  font-weight: 800;
}

button:focus-visible,
.escondido:focus-visible + .caixa {
  outline: 3px solid #735a9b;
  outline-offset: 3px;
}

/* =========================
   PERSONAGEM LUMI
========================= */

.lumi {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 12px;
  margin: 0 8px;
}

.balao {
  background: white;
  border: 2px solid var(--roxo-claro);
  border-radius: 18px 18px 3px 18px;
  padding: 16px 18px;
  font-size: 14px;
  line-height: 1.5;
  box-shadow: 0 5px 14px #49374515;
  width: 100%;
  max-width: 250px;
  min-width: 0;
}

.balao small {
  color: #705994;
  font-size: 13px;
  font-weight: 700;
}

.balao p {
  margin-top: 5px;
}

.mascote {
  width: 25%;
  max-width: 88px;
  height: auto;
  flex-shrink: 0;
  animation: aparecer 0.35s ease;
}

/* Animação das mensagens */

.mensagem-enter-active,
.mensagem-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.mensagem-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.mensagem-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

@keyframes aparecer {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* =========================
   MISSÕES DE HOJE
========================= */

.linha-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.linha-titulo h2 {
  font-size: 22px;
}

.linha-titulo .pequeno {
  font-size: 13px;
  white-space: nowrap;
}

/* Barra de progresso diário */

.barra-missoes {
  width: 100%;
  height: 8px;
  border-radius: 20px;
  background: var(--verde-claro);
  overflow: hidden;
  margin-bottom: 20px;
}

.progresso-missoes {
  height: 100%;
  background: var(--verde);
  border-radius: 20px;
  transition: width 0.4s ease;
}

/* Cartões das missões */

.missao {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  min-height: 84px;
  width: 100%;
  border: 2px solid #edf3f0;
  border-radius: 18px;
  margin-bottom: 14px;
  position: relative;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.missao:hover {
  border-color: #b8d9ca;
  transform: translateY(-2px);
}

.missao.feita {
  background: var(--verde-claro);
  border-color: transparent;
}

/* Checkbox */

.escondido {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.caixa {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 2px solid #202d40;
  border-radius: 9px;
  transition: background 0.2s ease;
}

.feita .caixa {
  border-color: transparent;
  background: #287a60;
}

/* Texto das missões */

.missao-texto {
  min-width: 0;
}

.missao-texto strong {
  display: block;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.4;
}

.missao-texto small {
  display: block;
  margin-top: 5px;
  font-size: 14px;
}

/* Pontos e energia */

.missao:has(.recompensa) {
  grid-template-columns: auto minmax(0, 1fr);
  row-gap: 8px;
}

.missao:has(.recompensa) .caixa {
  grid-row: span 2;
}

.missao-pontos.recompensa {
  flex-flow: row wrap;
  align-items: center;
  gap: 6px 12px;
}

.recompensa small {
  margin-right: auto;
  font-size: 14px;
}

.missao-pontos {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  font-size: 12px;
}

.missao-pontos span {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  white-space: nowrap;
  font-weight: 700;
}

.xp {
  color: #705994;
}

.en {
  color: #995425;
}

/* Ícones */

.ico {
  width: 20px;
  height: 20px;
}

.ico-pequeno {
  width: 14px;
  height: 14px;
}

/* Botão de começar sessão */

.botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 6px;
  background: #287a60;
  color: white;
  font-size: 16px;
  font-weight: 800;
  padding: 15px 26px;
  border-radius: 40px;
  max-width: 100%;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.botao:hover {
  background: #20634e;
  transform: translateY(-2px);
}

.botao:active {
  transform: scale(0.98);
}

/* atividade  */

.atividades h2 {
  margin-bottom: 20px;
}

.atividade {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 13px;
  padding: 18px;
  width: 100%;
  border: 2px solid #edf3f0;
  border-radius: 18px;
  background: white;
  text-align: left;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.atividade + .atividade {
  margin-top: 15px;
}

.atividade strong {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.4;
}

.atividade small {
  font-size: 14px;
  line-height: 1.5;
}

.icone-caixa {
  display: grid;
  place-items: center;
  background: var(--creme);
  width: 46px;
  height: 46px;
  border-radius: 13px;
}

.icone-caixa .ico {
  width: 25px;
  height: 25px;
}

.atividade:hover {
  border-color: var(--roxo-claro);
  transform: translateY(-2px);
}

.atividade.ativa {
  border-color: #735a9b;
  box-shadow: inset 0 0 0 1px #735a9b;
  background: var(--verde-claro);
}

/* Edição de missões */
.missao-texto { overflow-wrap: anywhere; }
.missoes .linha-titulo, .acoes { flex-wrap: wrap; }
.editar, .adicionar, .cancelar, .remover {
  font-size: 14px;
  font-weight: 800;
  padding: 8px 12px;
  border-radius: 14px;
}
.editar, .adicionar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #236449;
  background: var(--verde-claro);
}
.adicionar { width: 100%; margin: 14px 0; border: 1px dashed var(--verde); }
.editar:hover, .adicionar:hover { background: #d3ebdf; }
.resumo { margin-bottom: 6px; }
.linha-edicao {
  margin: 16px 0 0;
  min-width: 0;
  border: 1px solid #d5e5de;
  border-radius: 16px;
  padding: 10px 14px;
}
.linha-edicao legend { color: #236449; font-weight: 800; padding: 0 5px; }
.editor label { display: block; font-size: 14px; font-weight: 700; }
.editor input {
  display: block;
  width: 100%;
  border-radius: 10px;
  border: 1px solid #aebfb7;
  font: inherit;
  font-size: 16px;
  font-weight: 400;
  color: inherit;
  padding: 9px;
  margin: 4px 0 10px;
}
.editor input:focus { outline: 2px solid #735a9b; }
.acoes { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.remover, .aviso { color: #9c3228; }
.remover:hover { background: #fff1ef; }
.cancelar:hover { text-decoration: underline; }
.editor .botao { width: auto; margin: 0; padding: 10px 18px; }
.editor .botao:disabled { opacity: .5; cursor: not-allowed; transform: none; }
</style>
