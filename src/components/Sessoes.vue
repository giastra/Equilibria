<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { icon } from '../utils/assets'
import { equilibraStore } from '../stores/counter'
import { get, patch } from '../stores/api'

const props = defineProps(['missoes', 'humor', 'aEditar'])
const store = equilibraStore()
const opcoes = [
  {
    id: 'individual',
    titulo: 'Estudo individual',
    icone: 'livro-verde',
    xp: 20,
    energia: -20,
  },
  {
    id: 'grupo',
    titulo: 'Estudo em grupo',
    icone: 'grupo-lilas',
    xp: 15,
    energia: -15,
  },
  {
    id: 'descanso',
    titulo: 'Descanso',
    icone: 'lua-laranja',
    xp: 0,
    energia: 25,
  },
]
const pausas = ['Pausa livre', 'Respiração', 'Música', 'Caminhada']
const sugestao = computed(
  () =>
    ({
      esgotado: 'descanso',
      baixo: 'grupo',
      normal: 'individual',
      bem: 'individual',
      otimo: 'individual',
    })[props.humor],
)
const dialogo = ref(null)
const escolha = ref(null)
const descanso = computed(() => escolha.value?.id === 'descanso')
const disponiveis = computed(() =>
  props.missoes.filter((m) => !m.feita && !m.premiada),
)
const idMissao = ref(null)
const missao = computed(() =>
  disponiveis.value.find((m) => m.id === idMissao.value),
)
const colega = ref('')
const pausa = ref(pausas[0])
const minutos = ref(25)
const fase = ref('configurar')
const restante = ref(0)
const erro = ref('')
const audio = ref('')
const leitor = ref(null)
const ganho = ref(0)
let fim, intervalo, codigo
const formatar = (n) => String(n).padStart(2, '0')
const segundos = computed(() => Math.ceil(restante.value / 1000))
const tempo = computed(
  () =>
    formatar(Math.floor(segundos.value / 60)) +
    ':' +
    formatar(segundos.value % 60),
)
const respiracao = computed(() =>
  (minutos.value * 60 - segundos.value) % 10 < 4
    ? 'Inspira devagar'
    : 'Expira devagar',
)
const bloqueio = computed(() => {
  if (!Number.isFinite(store.getEnergy) || !Number.isFinite(store.getXP))
    return 'A aguardar os dados do utilizador. Verifica se a API está ligada.'
  if (descanso.value) return ''
  if (!disponiveis.value.length)
    return 'Adiciona uma missão pendente para começar.'
  if (store.getEnergy < -escolha.value.energia)
    return 'Energia insuficiente. Podes fazer uma pausa.'
  if (!missao.value) return 'Escolhe uma missão.'
  if (escolha.value.id === 'grupo' && !colega.value.trim())
    return 'Indica o nome de um colega.'
  return ''
})

function abrir(opcao) {
  escolha.value = opcao
  fase.value = 'configurar'
  erro.value = ''
  colega.value = ''
  pausa.value = pausas[0]
  minutos.value = descanso.value ? 5 : props.humor === 'normal' ? 15 : 25
  idMissao.value = disponiveis.value[0]?.id ?? null
  dialogo.value.showModal()
}

function libertarAudio() {
  leitor.value?.pause()
  if (audio.value) URL.revokeObjectURL(audio.value)
  audio.value = ''
}
function escolherAudio(e) {
  libertarAudio()
  const ficheiro = e.target.files[0]
  if (ficheiro) audio.value = URL.createObjectURL(ficheiro)
}
function tocar() {
  leitor.value?.play().catch(() => {
    erro.value = 'Usa os controlos do leitor para iniciar a música.'
  })
}
function fechar() {
  clearInterval(intervalo)
  libertarAudio()
  dialogo.value.close()
  escolha.value = null
}
onUnmounted(() => {
  clearInterval(intervalo)
  libertarAudio()
})

function sair() {
  if (fase.value === 'guardar') return
  if (
    ['ativa', 'pausada', 'erro'].includes(fase.value) &&
    !window.confirm('Sair da sessão sem continuar?')
  )
    return
  fechar()
}
function iniciar() {
  if (bloqueio.value || fase.value !== 'configurar') return
  codigo = crypto.randomUUID()
  restante.value = minutos.value * 60000
  retomar()
}
function atualizar() {
  restante.value = Math.max(0, fim - Date.now())
  if (!restante.value) concluir()
}
function retomar() {
  fase.value = 'ativa'
  fim = Date.now() + restante.value
  intervalo = setInterval(atualizar, 250)
  tocar()
}
function suspender() {
  clearInterval(intervalo)
  leitor.value?.pause()
  atualizar()
  if (restante.value) fase.value = 'pausada'
}

// O mesmo código é reutilizado ao repetir um pedido que falhou.
async function concluir() {
  if (!['ativa', 'erro'].includes(fase.value)) return
  clearInterval(intervalo)
  leitor.value?.pause()
  fase.value = 'guardar'
  erro.value = ''
  const base = 'http://localhost:3000'
  const rota = 'user/' + store.user.id
  const a = escolha.value
  const tarefa = missao.value
  try {
    let dados = await get(base, rota)
    const registos = dados.sessoes ?? []
    let registo = registos.find((s) => s.id === codigo)
    if (!registo) {
      if (
        !descanso.value &&
        (!tarefa || registos.some((s) => s.missao === tarefa.chave))
      ) {
        throw new Error('Esta missão já não está disponível.')
      }
      if (dados.energy + a.energia < 0) throw new Error('Energia insuficiente.')
      const energia = Math.min(100, dados.energy + a.energia)
      registo = {
        id: codigo,
        tipo: a.id,
        minutos: minutos.value,
        xp: a.xp,
        energia: energia - dados.energy,
        data: new Date().toISOString(),
        missao: descanso.value ? null : tarefa.chave,
        pausa: descanso.value ? pausa.value : null,
      }
      dados = await patch(base, rota, {
        energy: energia,
        xP: dados.xP + a.xp,
        sessoes: [...registos, registo],
        ...(a.id === 'grupo'
          ? { redeSuporte: (dados.redeSuporte ?? 0) + 1 }
          : {}),
        ...(descanso.value ? { bemEstar: (dados.bemEstar ?? 0) + 1 } : {}),
      })
    }
    store.user = dados
    ganho.value = registo.energia
    fase.value = 'fim'
  } catch (e) {
    fase.value = 'erro'
    erro.value =
      e.message === 'Energia insuficiente.' || e.message.includes('disponível')
        ? e.message
        : 'Não foi possível confirmar a gravação. Verifica a API e tenta novamente.'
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
      ref="dialogo"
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
                <option v-for="m in disponiveis" :key="m.id" :value="m.id">
                  {{ m.titulo }}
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
              <select v-model="pausa" @change="libertarAudio">
                <option v-for="p in pausas" :key="p">{{ p }}</option>
              </select>
            </label>
            <label v-if="pausa === 'Música'"
              >Escolhe um áudio do teu dispositivo
              <input
                type="file"
                accept="audio/*"
                required
                @change="escolherAudio"
              />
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
          <p>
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
        <audio
          v-if="audio"
          v-show="fase === 'ativa'"
          :src="audio"
          ref="leitor"
          controls
          loop
        ></audio>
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
progress,
audio {
  width: 100%;
  accent-color: #287a60;
}
audio {
  margin-top: 15px;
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
