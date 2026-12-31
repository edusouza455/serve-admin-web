import { describe, expect, it } from 'vitest'
import { formatCents, formatCurrency, formatDate, formatDateTime, fromCents, toCents } from '~/utils/formatters'

describe('formatters (dinheiro em centavos e datas America/Boa_Vista)', () => {
  it('converte reais para centavos inteiros sem erro de ponto flutuante', () => {
    expect(toCents(19.99)).toBe(1999)
    expect(toCents('200,50')).toBe(20050)
    expect(toCents(150)).toBe(15000)
    expect(toCents(0.1) + toCents(0.2)).toBe(30)
  })

  it('converte centavos inteiros de volta para decimal JSON', () => {
    expect(fromCents(1999)).toBe(19.99)
    expect(fromCents(15000)).toBe(150)
  })

  it('rejeita valores inválidos em centavos', () => {
    expect(() => toCents('abc')).toThrow()
    expect(() => fromCents(10.5)).toThrow()
  })

  it('formata centavos e moeda em BRL', () => {
    expect(formatCents(20050)).toContain('200,50')
    expect(formatCurrency(150)).toContain('150,00')
    expect(formatCurrency(null)).toBe('—')
  })

  it('formata datas UTC no fuso America/Boa_Vista (UTC-4)', () => {
    // 2026-12-31T02:30:00Z em Boa Vista (UTC-4) é 30/12/2026 22:30
    expect(formatDate('2026-12-31T02:30:00Z')).toBe('30/12/2026')
    expect(formatDateTime('2026-12-31T02:30:00Z')).toContain('30/12/2026')
    expect(formatDateTime('2026-12-31T02:30:00Z')).toContain('22:30')
    expect(formatDateTime(null)).toBe('—')
  })
})
