// +10 / −15 (com o sinal de menos tipográfico)
export const sinal = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)

// 400 -> "6h40"
export const horas = (minutos) => {
  const h = Math.floor(minutos / 60)
  const m = Math.round(minutos % 60)
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

