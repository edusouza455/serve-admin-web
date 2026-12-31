const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

const boaVistaDateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Boa_Vista',
  dateStyle: 'short',
  timeStyle: 'short'
})

const boaVistaDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Boa_Vista',
  dateStyle: 'short'
})

/**
 * Converte valor decimal da API (ou entrada numérica/texto) para centavos inteiros,
 * evitando contas com ponto flutuante em JS.
 */
export function toCents(value: number | string): number {
  const normalized = typeof value === 'number'
    ? value.toFixed(2)
    : value.trim().replace(/\s/g, '').replace(',', '.')

  const match = /^(-?)(\d+)(?:\.(\d{1,2})\d*)?$/.exec(normalized)
  if (!match) {
    throw new RangeError(`Valor monetário inválido: ${String(value)}`)
  }

  const sign = match[1] === '-' ? -1 : 1
  const whole = Number.parseInt(match[2] ?? '0', 10)
  const frac = (match[3] ?? '').padEnd(2, '0')
  const cents = whole * 100 + Number.parseInt(frac, 10)
  return sign * cents
}

/**
 * Converte centavos inteiros para número JSON com 2 casas decimais para envio à API.
 */
export function fromCents(cents: number): number {
  if (!Number.isInteger(cents)) {
    throw new RangeError(`Centavos devem ser inteiro: ${cents}`)
  }
  return Number((cents / 100).toFixed(2))
}

export function formatCents(cents: number | null | undefined): string {
  if (cents === null || cents === undefined || !Number.isInteger(cents)) {
    return '—'
  }
  const abs = Math.abs(cents)
  const reais = Math.floor(abs / 100)
  const rem = abs % 100
  const formatted = brlFormatter.format(reais + rem / 100)
  return cents < 0 ? `-${formatted}` : formatted
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—'
  }
  return formatCents(toCents(value))
}

export function formatDateTime(isoUtc: string | null | undefined): string {
  if (!isoUtc) {
    return '—'
  }
  const date = new Date(isoUtc)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return boaVistaDateTimeFormatter.format(date)
}

export function formatDate(isoUtc: string | null | undefined): string {
  if (!isoUtc) {
    return '—'
  }
  const date = new Date(isoUtc)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return boaVistaDateFormatter.format(date)
}
