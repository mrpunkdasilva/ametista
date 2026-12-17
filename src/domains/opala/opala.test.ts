import { describe, expect, it } from 'vitest'
import {
  buildOpalaWhatsAppUrl,
  formatOpalaCurrency,
  opalaDossierTagMeta,
  opalaPriorityMeta,
  opalaVerdictMeta,
} from './index'

describe('OpalaDomain', () => {
  it('formats BRL currency values', () => {
    expect(formatOpalaCurrency(149.9)).toContain('149,90')
  })

  it('builds sanitized WhatsApp deep links', () => {
    expect(buildOpalaWhatsAppUrl('(11) 99999-1000', 'Olá Opala')).toBe(
      'https://wa.me/11999991000?text=Ol%C3%A1%20Opala',
    )
  })

  it('exposes CRM 4P metadata dictionaries', () => {
    expect(opalaVerdictMeta.GO.tone).toBe('success')
    expect(opalaPriorityMeta.P1.tone).toBe('primary')
    expect(opalaDossierTagMeta.fato.label).toBe('[fato]')
  })
})
