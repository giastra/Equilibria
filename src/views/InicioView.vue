<template>
  <div class="inicio">

    <!-- CABEÇALHO -->

    <div class="topo">
      <h1>Olá, {{ nome }}!</h1>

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
            Construtor de Hábitos · faltam {{ xpMax - xp }}
            XP para Navegador
          </small>
        </div>
      </div>
    </div>

    <!-- INFORMAÇÃO CENTRAL -->

    <div class="info-central">
      <p class="semana">
        Semana 7 de 13
        <br />
        época de avaliações a chegar
      </p>

      <p class="sub">
        Tens {{ energia }} de 100 pontos de Energia hoje.
      </p>
    </div>

    <!-- GRELHA PRINCIPAL -->

    <div class="grelha">

      <!-- COLUNA ESQUERDA -->

      <div class="coluna">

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
            v-model="m.feita" :disabled="m.premiada"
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
            <small v-if="m.premiada">Recompensa recebida</small>
          </span>

          <span class="missao-pontos">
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

      <Sessoes :missoes="missoes" :humor="humor" :a-editar="!!rascunho" />
    </div>
  </div>
</template>

<script setup>

/* Importação das ferramentas do Vue para gerir variáveis
reativas, cálculos e alterações na interface. 
(cria variáveis reativas + calcula valores automaticamente + observa alterações numa variável 
e executa uma ação quando esta muda + espera que o Vue termine de atualizar a interface antes 
de executar a próxima ação.)*/

import { ref, computed, watch, nextTick } from 'vue'


import { icon, img } from '../utils/assets'

/* Importa o componente responsável pelas sessões de estudo 
individual, estudo em grupo e descanso.*/

import Sessoes from '../components/Sessoes.vue'

/* Importa a função que permite aceder aos dados partilhados do utilizador, 
como o nome, energia, XP e nível. */
import { equilibraStore } from '@/stores/counter'


const user = equilibraStore()  /* Permite aceder à store onde estão guardados os dados do utilizador. */

/* Verifica se o nome do utilizador está disponível.
Caso seja null ou undefined, apresenta reticências.
Caso contrário, apresenta o nome do utilizador. */

const nome = computed(() => {
  if (user.getName === null || user.getName === undefined) {
    return "..."
  } else {
    return user.getName
  }
})


/* Obtém a energia do utilizador. Caso não esteja disponível, apresenta 0. */

const energia = computed(() => {
  if (user.getEnergy === null || user.getEnergy === undefined){
    return 0
  } else {
    return user.getEnergy
  }
})

/* Obtém o xp do utilizador. Caso não esteja disponível, apresenta 0. */

const xp = computed(() => {
  if (user.getXP === null || user.getXP === undefined){
    return 0 
  } else {
    return user.getXP
  }
})

/* Obtém o nevel  do utilizador. Caso não esteja disponível, apresenta 0. */


const nivel = computed (() => {
  if (user.getLevel === null || user.getLevel === undefined){
    return 0 
  } else {
    return user.getLevel
  }
})


/* calcula o total de XP necessário para atingir o proximo nivel  */


const xpMax = computed(() => {
  const proximoNivel = nivel.value +1
  const pontosNecessarios = 500 * proximoNivel
  return pontosNecessarios


})


/* card de missões  */

const missoes = ref([
  {
    id: 1,
    titulo: 'Aula de Engenharia de Software',
    detalhe: 'Tarefa · 2h',
    xp: 10,
    energia: -10,
    feita: false,
  },
  {
    id: 2,
    titulo: 'Almoço com o grupo do AMA',
    detalhe: 'Rede de suporte · 1h',
    xp: 10,
    energia: 5,
    feita: false,
  },
  {
    id: 3,
    titulo: 'Rever apontamentos de Bases de Dados',
    detalhe: 'Sessão de estudo · 45 min',
    xp: 20,
    energia: -15,
    feita: false,
  },
  {
    id: 4,
    titulo: 'Ficha F08 de Vue',
    detalhe: 'Tarefa partilhada com a Clara · 1h30',
    xp: 10,
    energia: -15,
    feita: false,
  },
])

/* Identifica as missões guardadas no navegador */

const chaveMissoes = 'equilibria:missoes:0:v1'

/* Guarda possíveis mensagens de erro  */
 const aviso = ref("")

 try {
  const dados = localStorage.getItem(chaveMissoes)

  // Verifica se existem missões guardadas
  if (dados !== null) {
    const guardadas = JSON.parse(dados)

    if (Array.isArray(guardadas)) {
      missoes.value = guardadas
    }
  }
} catch {
  aviso.value = 'Não foi possível ler as missões guardadas neste navegador.'
}


// Guarda automaticamente as alterações das missões
watch(missoes, (lista) => {

  /* Observa as alterações nas missões e guarda-as automaticamente
no navegador. Caso ocorra um erro, apresenta um aviso. */

  try {
    const dados = JSON.stringify(lista) /* Converte a lista de missões em texto JSON */

    localStorage.setItem(chaveMissoes, dados) /* Guarda os dados das missões no navegador */
    aviso.value = '' /*  Limpa qualquer mensagem de aviso anterior */

  } catch {
    /* Se ocorrer um erro ao guardar as missões, define uma mensagem de aviso */
    aviso.value = 'Não foi possível guardar as missões.'
  }
}, { deep: true }) // Deteta alterações nas propriedades de cada missão


/* Cria uma chave única para cada missão que ainda não tenha uma */

for (const missao of missoes.value) { /* percorre todas as missões da lista  */
  if (missao.chave === undefined || missao.chave === null) { /* se não houver missões */
    missao.chave = crypto.randomUUID() /* Gera e atribui uma chave única à missão */
  }
}



/* Verifica se existem sessões concluídas*/
watch(() => user.user.sessoes, (registos) => {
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

// Define o próximo identificador das missões
let proximoId = 1

// Escolhe aleatoriamente um elemento de um array
function sortear(opcoes) {
  const posicao = Math.floor(Math.random() * opcoes.length)
  return opcoes[posicao]
}



/* Guarda a referência ao botão Editar */
const botaoEditar = ref(null)

/* Abre o editor de missões */
async function editarMissoes() {

  /* Cria uma lista temporária */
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

  /* Aumenta o ID para a próxima missão */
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


/* fiquei aqui */

function guardarMissoes() {
  if (rascunho.value.some(m => !m.titulo.trim())) return

  // Só as missões novas recebem valores aleatórios.
  missoes.value = rascunho.value.map(m => ({
    ...m,
    titulo: m.titulo.trim(),
    detalhe: m.detalhe.trim(),
    xp: m.xp ?? sortear([5, 10, 15, 20, 25]),
    energia: m.energia ?? sortear([-20, -15, -10, -5, 5, 10]),
  }))
  fecharEditor()
}

/* Número de missões concluídas (basicamente é criada uma uma constante chamada feitas que filtra
automaticamente as selecionadas como feitas de todas as missões )*/
const feitas = computed(() =>
  missoes.value.filter((missao) => missao.feita).length
)

/* Número de missões concluídas (basicamente é criada uma uma constante chamada pendentes que filtra
automaticamente as que não foram selecionadas como "por fazer " de todas as missões )*/

const pendentes = computed(() =>
  missoes.value.length - feitas.value
)

/* /* Calcula automaticamente a percentagem de missões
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

/* /* Guarda o estado emocional selecionado pelo utilizador.
Inicialmente, nenhum estado está selecionado, por isso
o valor começa a null. */ 

const humor = ref(null)

// =========================
// MENSAGENS DA LUMI
// =========================

const mensagem = computed(() => {
  if (!missoes.value.length) return 'Queres adicionar a primeira missão do dia?'
  if (pendentes.value === 0) {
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

/* Valores de XP e energia */

const sinal = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)
</script>

<style scoped>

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
   BARRA DE NAVEGAÇÃO
========================= */

:global(.navbar:has(+ main .inicio)) {
  background: #202d40;
  min-height: 96px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 16px max(34px, calc(50% - 606px));
  border-radius: 0 0 8px 8px;
}

/* Logótipo e nome */

:global(.navbar:has(+ main .inicio) .marca) {
  display: flex;
  align-items: center;
  justify-self: start;
  gap: 10px;
}

:global(.navbar:has(+ main .inicio) .marca-icone) {
  height: 64px;
  width: auto;
  object-fit: contain;
  transform: translateY(4px);
}

:global(.navbar:has(+ main .inicio) .marca-nome) {
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
  color: white;
}

/* Menu central */

:global(.navbar:has(+ main .inicio) .links) {
  display: flex;
  align-items: center;
  justify-content: center;
  justify-self: center;
  gap: 8px;
}

:global(.navbar:has(+ main .inicio) .links a) {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  min-height: 42px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 700;
  transition: background 0.2s ease;
}

:global(.navbar:has(+ main .inicio) .links a:hover) {
  background: #ffffff18;
}

:global(.navbar:has(+ main .inicio) .links a.router-link-exact-active) {
  background: var(--verde-claro);
  color: #202d40;
}

/* Lado direito da navbar */

:global(.navbar:has(+ main .inicio) .direita) {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  justify-self: end;
  gap: 30px;
}


/* Energia */

:global(.navbar:has(+ main .inicio) .energia) {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 15px;
  gap: 5px;
  font-size: 15px;
  font-weight: 800;
  border-radius: 30px;
  background: var(--laranja);
  color: #202d40;
  white-space: nowrap;
}

:global(.navbar:has(+ main .inicio) .energia .ico) {
  width: 17px;
  height: 17px;
}

/* Notificações */

:global(.navbar:has(+ main .inicio) .direita > .ico) {
  width: 22px;
  height: 22px;
  object-fit: contain;
  flex-shrink: 0;
}

/* Avatar do utilizador */

:global(.navbar:has(+ main .inicio) .avatar) {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 16px;
  font-weight: 800;
  background: var(--roxo-claro);
  color: #202d40;
  flex-shrink: 0;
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
