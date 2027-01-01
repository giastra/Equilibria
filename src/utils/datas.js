// Contas com datas no formato "AAAA-MM-DD" (o formato das missões no user.json).
// As datas vêm sempre das missões de cada utilizador.

// data local de hoje -> "2027-01-01"
export const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "2027-01-03" -> Date à meia-noite local (evita o desvio de fuso do new Date("AAAA-MM-DD"))
const paraData = (data) => {
  const [a, m, d] = data.split('-').map(Number)
  return new Date(a, m - 1, d)
}

// dias que faltam até à data (0 = hoje, negativo = já passou)
export const diasAte = (data) => Math.round((paraData(data) - paraData(hoje())) / 86400000)

const DIAS = ['no domingo', 'na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado']

// texto para os momentos: "hoje", "amanhã", "na sexta" (até 6 dias) ou "a 20/1"
export const quando = (data) => {
  const dias = diasAte(data)
  if (dias === 0) return 'hoje'
  if (dias === 1) return 'amanhã'
  const d = paraData(data)
  if (dias > 1 && dias < 7) return DIAS[d.getDay()]
  return `a ${d.getDate()}/${d.getMonth() + 1}`
}
