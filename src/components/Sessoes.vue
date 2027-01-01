<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { icon } from '../utils/assets'
import { useJogadorStore } from '../stores/jogadorStore'
import { useMissoesStore } from '../stores/missoesStore'
import { API_BASE_URL, UTILIZADOR_ID } from '../api/config'
import { get, patch } from '../api/api'

defineOptions({ name: 'PainelSessoes' })

/* Recebe os dados da página inicial */
const props = defineProps(['missoes', 'humor', 'aEditar'])

const store = useJogadorStore()
const tarefas = useMissoesStore()

/* Opções disponíveis */
const opcoes = [
  {
    id: 'individual',
    titulo: 'Estudo individual',
    icone: 'livro-verde',
    xp: 20,
    energia: -20
  },
  {
    id: 'grupo',
    titulo: 'Estudo em grupo',
    icone: 'grupo-lilas',
    xp: 15,
    energia: -15
  },
  {
    id: 'descanso',
    titulo: 'Descanso',
    icone: 'lua-laranja',
    xp: 0,
    energia: 25
  }
]

/* Tipos de pausa */
const pausas = ['Pausa livre', 'Respiração', 'Caminhada']

/* Sugere uma atividade de acordo com o humor */
const sugestao = computed(() => {
  if (store.utilizador?.energia < 30 || props.humor === 'esgotado') {
    return 'descanso'
  }

  if (props.humor === 'baixo') {
    return 'grupo'
  }

  return 'individual'
})

/* Dados da sessão */
const modal = ref(null) /* «Cria uma referência ao modal para permitir a sua abertura e fecho através do JavaScript.» */
const escolha = ref(null) /* Guarda a opção escolhida pelo utilizador. */
const idMissao = ref(null) /* Guarda o identificador da missão selecionada. */
const colega = ref('') /* Guarda o nome do colega, inicialmente vazio. */
const pausa = ref('Pausa livre') /* Define a pausa livre como opção inicial. */
const minutos = ref(25) /* Define a duração inicial de 25 minutos. */
const fase = ref('configurar') /* Define a configuração como fase inicial. */
const restante = ref(0) /* Guarda o tempo restante, inicialmente zero. */
const erro = ref('') /* Guarda mensagens de erro, inicialmente vazio. */
const ganho = ref(0) /* Guarda a recompensa obtida, inicialmente zero. */

/* utiliza-se ref pq permite atualizar automaticamente a interface */


/* Variáveis do temporizador */
let fim = undefined
let intervalo = undefined
let codigo = undefined

/* Verifica se foi escolhido o descanso */
const descanso = computed(() => {
  if (!escolha.value) {
    return false
  }

  return escolha.value.id === 'descanso'
})


/* Guarda as missões que ainda estão disponíveis */
const disponiveis = computed(() => props.missoes ?? [])
const revisao = ref(false)
const emit = defineEmits(['revisao-concluida'])

/* Procura a missão selecionada */
const missao = computed(() => {
  for (const tarefa of disponiveis.value) {
    if (tarefa.id === idMissao.value) {
      return tarefa
    }
  }

  return null
})


/* Adiciona um zero aos números inferiores a 10 */
function formatar(numero) {
  if (numero < 10) {
    return '0' + numero
  }

  return String(numero)
}

/* Converte os milissegundos em segundos */
const segundos = computed(() => {
  return Math.ceil(restante.value / 1000)
})

/* Apresenta o tempo no formato 00:00 */
const tempo = computed(() => {
  const min = Math.floor(segundos.value / 60)
  const seg = segundos.value % 60

  return formatar(min) + ':' + formatar(seg)
})

/* Orienta o exercício de respiração */
const respiracao = computed(() => {
  const decorrido = minutos.value * 60 - segundos.value

  if (decorrido % 10 < 4) {
    return 'Inspira devagar'
  }

  return 'Expira devagar'
})

/* Verifica se é possível iniciar a sessão */
const bloqueio = computed(() => {
  if (!escolha.value) {
    return ''
  }

  if (
    !Number.isFinite(store.utilizador?.energia) ||
    !Number.isFinite(store.utilizador?.xp)
  ) {
    return 'A aguardar os dados do utilizador.'
  }

  if (descanso.value) {
    return ''
  }

  if (disponiveis.value.length === 0) {
    return 'Adiciona uma missão pendente para começar.'
  }

  if (!missao.value?.premiada && store.utilizador?.energia < -escolha.value.energia) {
    return 'Energia insuficiente. Podes fazer uma pausa.'
  }

  if (!missao.value) {
    return 'Escolhe uma missão.'
  }

  if (escolha.value.id === 'grupo' && colega.value.trim() === '') {
    return 'Indica o nome de um colega.'
  }

  return ''
})

/* Abre a janela de configuração da sessão */
function abrir(opcao) {
  escolha.value = opcao
  fase.value = 'configurar'
  erro.value = ''
  colega.value = ''
  pausa.value = 'Pausa livre'
  ganho.value = 0

  /* Define a duração inicial */
  if (descanso.value) {
    minutos.value = 5
  } else if (props.humor === 'normal') {
    minutos.value = 15
  } else {
    minutos.value = 25
  }

  /* Seleciona a primeira missão disponível */
  if (disponiveis.value.length > 0) {
    idMissao.value = disponiveis.value[0].id
  } else {
    idMissao.value = null
  }

  modal.value.showModal()
}

/* Fecha a janela da sessão */
function fechar() {
  clearInterval(intervalo)
  modal.value.close()
  escolha.value = null
}

/* Para o temporizador ao sair da página */
onUnmounted(() => {
  clearInterval(intervalo)
})

/* Confirma se o utilizador pretende abandonar a sessão */
function sair() {
  if (fase.value === 'guardar') {
    return
  }

  if (
    fase.value === 'ativa' ||
    fase.value === 'pausada' ||
    fase.value === 'erro'
  ) {
    const confirmar = window.confirm('Sair da sessão sem continuar?')

    if (!confirmar) {
      return
    }
  }

  fechar()
}

/* Inicia uma nova sessão */
function iniciar() {
  if (bloqueio.value || fase.value !== 'configurar') {
    return
  }

  codigo = crypto.randomUUID()

  /* Converte os minutos em milissegundos */
  restante.value = minutos.value * 60000

  retomar()
}

/* Atualiza o tempo restante */
function atualizar() {
  restante.value = Math.max(0, fim - Date.now())

  if (restante.value === 0) {
    concluir()
  }
}

/* Inicia ou retoma o temporizador */
function retomar() {
  clearInterval(intervalo)

  fase.value = 'ativa'
  fim = Date.now() + restante.value

  intervalo = setInterval(atualizar, 250)
}

/* Coloca a sessão em pausa */
function suspender() {
  clearInterval(intervalo)

  atualizar()

  if (restante.value > 0) {
    fase.value = 'pausada'
  }
}

/* Conclui a sessão e guarda os resultados na API */
async function concluir() {
  if (fase.value !== 'ativa' && fase.value !== 'erro') {
    return
  }

  clearInterval(intervalo)

  fase.value = 'guardar'
  erro.value = ''

  const base = API_BASE_URL
  const atividade = escolha.value
  const tarefa = missao.value

  revisao.value = !descanso.value && !!tarefa?.premiada
  if (revisao.value) {
    emit('revisao-concluida', tarefa)
    fase.value = 'fim'
    return
  }

  try {
    const rota = `utilizadores/${UTILIZADOR_ID}`

    /* Obtém os dados atualizados do utilizador */
    let dados = await get(base, rota)

    const registos = dados.sessoes || []

    /* Verifica se a sessão já foi guardada */
    let registo = null

    for (const sessao of registos) {
      if (sessao.id === codigo) {
        registo = sessao
        break
      }
    }

    /* Guarda apenas sessões que ainda não existem */
    if (!registo) {

      /* Evita concluir a mesma missão duas vezes */
      if (!descanso.value) {
        if (!tarefa) {
          throw new Error('Esta missão já não está disponível.')
        }

        for (const sessao of registos) {
          if (sessao.missao === tarefa.chave) {
            throw new Error('Esta missão já não está disponível.')
          }
        }
      }

      /* Calcula a nova energia */
      let energia = dados.energia + atividade.energia

      if (energia < 0) {
        throw new Error('Energia insuficiente.')
      }

      if (energia > dados.energiaMax) {
        energia = dados.energiaMax
      }

      /* Cria o registo da sessão */
      registo = {
        id: codigo,
        tipo: atividade.id,
        minutos: minutos.value,
        xp: atividade.xp,
        energia: energia - dados.energia,
        data: new Date().toISOString(),
        missao: null,
        pausa: null
      }

      if (descanso.value) {
        registo.pausa = pausa.value
      } else {
        registo.missao = tarefa.chave
      }

      /* Guarda o nome do colega no estudo em grupo */
      if (atividade.id === 'grupo') {
        registo.colega = colega.value.trim()
      }

      /* Adiciona a sessão à lista de registos */
      registos.push(registo)

      /* Prepara os dados a atualizar */
      const atualizarDados = {
        energia,
        xp: dados.xp + atividade.xp,
        sessoes: registos
      }

      /* Aumenta a rede de suporte */
      if (atividade.id === 'grupo') {
        atualizarDados.redeSuporte = (dados.redeSuporte || 0) + 1
      }

      /* Aumenta o bem-estar */
      if (descanso.value) {
        atualizarDados.bemEstar = (dados.bemEstar || 0) + 1
      }

      /* Guarda as alterações na API */
      dados = await patch(base, rota, atualizarDados)
    }

    /* Atualiza os dados apresentados na aplicação */
    if (tarefa?.origem && !descanso.value) {
      // A recompensa já foi contabilizada na sessão.
      await patch(base, 'missoes/' + tarefa.origem, { feita: true })
      const original = tarefas.missoes.find(m => m.id === tarefa.origem)
      if (original) original.feita = true
    }
    store.utilizador = dados
    ganho.value = registo.energia
    fase.value = 'fim'

  } catch (e) {
    fase.value = 'erro'

    if (
      e.message === 'Energia insuficiente.' ||
      e.message === 'Esta missão já não está disponível.'
    ) {
      erro.value = e.message
    } else {
      erro.value = 'Não foi possível guardar. Verifica a API e tenta novamente.'
    }
  }
}
</script>

<template>
  <section class="cartao escolhas">
    <h2>O que queres fazer agora?</h2>
    <p v-if="aEditar">
      Guarda ou cancela a edição das missões antes de começar.
    </p>
    <button
      v-for="a in opcoes"
      :key="a.id"
      class="opcao"
      :disabled="aEditar"
      @click="abrir(a)"
      aria-haspopup="dialog"
    >
      <span class="linha">
        <span class="simbolo"><img :src="icon(a.icone)" alt="" /></span>
        <small v-if="sugestao === a.id" class="sugestao"
          >Sugerido pela Lumi</small
        >
      </span>
      <strong>{{ a.titulo }}</strong>
      <small
        >{{ a.energia > 0 ? '+' : '' }}{{ a.energia }} energia
        {{ a.xp ? ' · +' + a.xp + ' XP' : ' · +1 bem-estar' }}
        {{ a.id === 'grupo' ? ' · +1 rede de suporte' : '' }}
      </small>
    </button>
    <dialog
      ref="modal"
      aria-labelledby="titulo-sessao"
      @cancel.prevent="sair"
    >
      <div v-if="escolha" class="painel">
        <div class="linha">
          <span class="simbolo"><img :src="icon(escolha.icone)" alt="" /></span>
          <h2 id="titulo-sessao">{{ escolha.titulo }}</h2>
          <button
            class="fechar"
            aria-label="Fechar"
            :disabled="fase === 'guardar'"
            @click="sair"
          >
            ×
          </button>
        </div>
        <form v-if="fase === 'configurar'" @submit.prevent="iniciar">
          <template v-if="!descanso">
            <label
              >Missão
              <select
                v-model="idMissao"
                required
                :disabled="!disponiveis.length"
              >
                <option v-if="!disponiveis.length" :value="null" disabled>Sem missões disponíveis</option>
                <option v-for="m in disponiveis" :key="m.id" :value="m.id">
                  {{ m.titulo }}{{ m.premiada ? ' · Revisão' : '' }}
                </option>
              </select>
            </label>
            <label v-if="escolha.id === 'grupo'"
              >Nome do colega
              <input
                v-model="colega"
                placeholder="Com quem vais estudar?"
                maxlength="48"
                required
              />
            </label>
          </template>
          <template v-else>
            <label
              >Tipo de pausa
              <select v-model="pausa">
                <option v-for="p in pausas" :key="p">{{ p }}</option>
              </select>
            </label>
          </template>
          <fieldset>
            <legend>Duração em minutos</legend>
            <div class="tempos">
              <button
                type="button"
                v-for="t in descanso ? [5, 10, 15, 20] : [15, 25, 45, 60]"
                :key="t"
                :aria-pressed="minutos === t"
                @click="minutos = t"
              >
                {{ t }}
              </button>
            </div>
          </fieldset>
          <p class="efeito" v-if="descanso">
            Recupera até 25 de energia (máximo de 100) e ganha 1 ponto de
            bem-estar.
          </p>
          <p class="efeito" v-else-if="missao?.premiada">
            Já recebeste a recompensa. Esta revisão marca a missão como feita sem gastar energia nem dar novos pontos.
          </p>
          <p class="efeito" v-else>
            Ao terminar, recebes {{ escolha.xp }} XP e gastas
            {{ -escolha.energia }} de energia{{
              escolha.id === 'grupo'
                ? '. A rede de suporte aumenta 1 ponto'
                : ''
            }}. Estes valores substituem os da missão.
          </p>
          <p v-if="bloqueio" role="status">{{ bloqueio }}</p>
          <div class="acoes">
            <button type="button" @click="fechar">Cancelar</button>
            <button class="principal" :disabled="!!bloqueio">
              {{ descanso ? 'Começar pausa' : 'Começar sessão' }}
            </button>
          </div>
        </form>
        <div v-else-if="fase === 'ativa' || fase === 'pausada'" class="relogio">
          <strong>{{ descanso ? pausa : missao?.titulo }}</strong>
          <p v-if="colega">Com {{ colega }}</p>
          <div class="tempo" role="timer">{{ tempo }}</div>
          <progress
            :value="minutos * 60000 - restante"
            :max="minutos * 60000"
            aria-label="Tempo decorrido"
          ></progress>
          <p>
            {{
              fase === 'pausada'
                ? 'Em pausa'
                : descanso && pausa === 'Respiração'
                  ? respiracao
                  : 'Mantém esta página aberta.'
            }}
          </p>
          <div class="acoes">
            <button @click="sair">Abandonar</button>
            <button
              v-if="fase === 'ativa'"
              class="principal pausar"
              @click="suspender"
            >
              Pausar
            </button>
            <button v-else class="principal retomar" @click="retomar">
              Retomar
            </button>
          </div>
        </div>
        <p v-else-if="fase === 'guardar'" role="status">A guardar…</p>
        <div v-else-if="fase === 'fim'" class="resultado">
          <h3>{{ descanso ? 'Pausa concluída!' : 'Missão concluída!' }}</h3>
          <p v-if="revisao">Revisão concluída sem alterar os XP ou a energia.</p>
          <p v-else>
            {{ descanso ? '+1 bem-estar' : '+' + escolha.xp + ' XP' }} ·
            {{ ganho > 0 ? '+' : '' }}{{ ganho }} energia{{
              escolha.id === 'grupo' ? ' · +1 rede de suporte' : ''
            }}
          </p>
          <button class="principal" @click="fechar">Voltar ao início</button>
        </div>
        <p v-if="erro" role="alert">{{ erro }}</p>
        <button
          v-if="fase === 'erro'"
          class="principal repetir"
          @click="concluir"
        >
          Tentar novamente
        </button>
      </div>
    </dialog>
  </section>
</template>
<style scoped>
.escolhas {
  display: grid;
  gap: 15px;
  align-content: start;
  min-width: 0;
  padding: 26px;
}
h2 {
  font-size: 20px;
  line-height: 1.35;
  font-weight: 800;
}
button,
input,
select {
  font: inherit;
  color: inherit;
}
button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font-weight: 800;
  border-radius: 22px;
  padding: 10px 14px;
}
button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
:focus-visible {
  outline: 3px solid #735a9b;
  outline-offset: 3px;
}
.opcao {
  display: grid;
  gap: 11px;
  text-align: left;
  border: 2px solid #e6eee9;
  border-radius: 18px;
  padding: 18px;
  background: white;
  transition:
    background 0.2s,
    border-color 0.2s;
}
.opcao:hover:not(:disabled),
.opcao:focus-visible {
  border-color: #735a9b;
  background: var(--verde-claro);
}
.linha,
.acoes,
.tempos {
  display: flex;
  align-items: center;
  gap: 10px;
}
.linha {
  justify-content: flex-start;
}
.simbolo {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--creme);
  flex: none;
}
img {
  width: 24px;
  height: 24px;
}

.fechar {
  margin-left: auto;
  color: #735a9b;
  font-size: 23px;
}
strong {
  font-size: 17px;
}
small,
p {
  font-weight: 500;
  line-height: 1.5;
  color: #505962;
  font-size: 14px;
}
.sugestao {
  font-size: 12px;
  line-height: 1.2;
  font-weight: 800;
  background: #e6f3ec;
  color: #24634f;
  border-radius: 12px;
  padding: 6px 9px;
}
dialog {
  background: white;
  color: #202d40;
  width: min(440px, 94vw);
  max-height: 92dvh;
  border: 0;
  border-radius: 26px;
  padding: 0;
  box-shadow: 0 20px 70px #12253f33;
}
dialog::backdrop {
  background: #16233d88;
}
.painel {
  padding: clamp(16px, 4vw, 28px);
  overflow-wrap: anywhere;
}
.fechar {
  padding: 4px 10px;
}
label,
legend {
  font-size: 14px;
  font-weight: 800;
  display: block;
}
label,
fieldset,
.relogio,
.resultado {
  margin-top: 20px;
}
select,
input {
  display: block;
  width: 100%;
  margin-top: 6px;
  border: 1px solid #b5c9c0;
  border-radius: 12px;
  padding: 11px;
  background: white;
  font-size: 16px;
  font-weight: 500;
}
fieldset {
  border: 0;
  padding: 0;
  min-width: 0;
}
.tempos {
  margin-top: 8px;
  gap: 8px;
}
.tempos button {
  flex: 1;
  background: #f2f4f6;
  padding: 10px 5px;
}
.tempos button[aria-pressed='true'] {
  background: #735a9b;
  color: white;
}
.efeito {
  padding: 14px;
  border-radius: 14px;
  background: #e6f3ec;
  color: #215b49;
  margin: 18px 0;
}
.acoes {
  justify-content: space-between;
  flex-wrap: wrap;
  margin-top: 18px;
}
.principal {
  background: #287a60;
  color: white;
  padding: 12px 19px;
}
.principal:hover {
  background: #20634e;
}
.relogio,
.resultado {
  text-align: center;
}
.tempo {
  font-size: clamp(48px, 10vw, 76px);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #735a9b;
}
progress {
  width: 100%;
  accent-color: #287a60;
}
[role='alert'] {
  color: #923e30;
}
@media (max-width: 1180px) {
  .escolhas {
    padding: 20px;
  }
  .opcao {
    padding: 14px;
  }
  .linha {
    gap: 6px;
  }
}
@media (min-width: 801px) and (max-width: 1020px) {
  .escolhas {
    grid-column: 1/-1;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .escolhas > h2,
  .escolhas > p {
    grid-column: 1/-1;
  }
}
@media (max-width: 520px) {
  .escolhas {
    padding: 16px;
  }
  .acoes button {
    padding: 10px;
    font-size: 14px;
  }
}
</style>
