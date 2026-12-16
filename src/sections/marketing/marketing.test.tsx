import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../../components/button/button'
import { ComparisonTable } from './comparison-table'
import { CookieConsentBanner } from './cookie-consent-banner'
import { CTABanner } from './cta-banner'
import { FAQSection } from './faq-section'
import { FeatureGrid } from './feature-grid'
import { NewsletterBanner } from './newsletter-banner'
import { PricingSection } from './pricing-section'
import { StatsSection } from './stats-section'

describe('PricingSection', () => {
  it('alterna preços entre mensal e anual e dispara onSelect', () => {
    const onSelect = vi.fn()
    render(
      <PricingSection
        title="Planos"
        plans={[
          {
            id: 'pro',
            name: 'Pro',
            monthlyPrice: 'R$ 50',
            yearlyPrice: 'R$ 500',
            highlighted: true,
            features: ['Suporte prioritário'],
            onSelect,
          },
        ]}
      />,
    )

    expect(screen.getByText('R$ 50')).toBeInTheDocument()
    expect(screen.getByText('Mais popular')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Anual' }))
    expect(screen.getByText('R$ 500')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar plano' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})

describe('FeatureGrid', () => {
  it('renderiza eyebrow, título e itens da grade', () => {
    render(
      <FeatureGrid
        eyebrow="Recursos"
        title="Destaques"
        columns={2}
        items={[
          { id: '1', title: 'Rápido', description: 'Carregamento veloz.' },
          { id: '2', title: 'Seguro', description: 'Proteção nativa.' },
        ]}
      />,
    )

    expect(screen.getByText('Recursos')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Destaques' })).toBeInTheDocument()
    expect(screen.getByText('Rápido')).toBeInTheDocument()
    expect(screen.getByText('Seguro')).toBeInTheDocument()
  })
})

describe('CTABanner', () => {
  it('renderiza título, descrição e ações', () => {
    render(
      <CTABanner
        title="Comece hoje"
        description="Teste grátis por 14 dias."
        variant="dark"
        align="split"
        primaryAction={<Button>Criar conta</Button>}
        secondaryAction={<Button variant="secondary">Saber mais</Button>}
      />,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Comece hoje' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Saber mais' })).toBeInTheDocument()
  })
})

describe('FAQSection', () => {
  it('filtra perguntas pelo campo de busca', () => {
    render(
      <FAQSection
        title="Dúvidas"
        searchable
        items={[
          { value: '1', title: 'Como instalar?', content: 'Use npm install.' },
          { value: '2', title: 'Tem suporte a temas?', content: 'Sim, via tokens CSS.' },
        ]}
      />,
    )

    expect(screen.getByText('Como instalar?')).toBeInTheDocument()
    expect(screen.getByText('Tem suporte a temas?')).toBeInTheDocument()

    const searchInput = screen.getByRole('searchbox')
    fireEvent.change(searchInput, { target: { value: 'temas' } })

    expect(screen.queryByText('Como instalar?')).not.toBeInTheDocument()
    expect(screen.getByText('Tem suporte a temas?')).toBeInTheDocument()
  })
})

describe('ComparisonTable', () => {
  it('renderiza cabeçalhos e valores booleanos e textuais', () => {
    render(
      <ComparisonTable
        title="Comparativo"
        plans={[
          { id: 'free', name: 'Grátis' },
          { id: 'pro', name: 'Pro', highlighted: true },
        ]}
        rows={[
          { feature: 'Usuários', values: ['1', 'Ilimitados'] },
          { feature: 'SSO', values: [false, true] },
        ]}
      />,
    )

    expect(screen.getByRole('columnheader', { name: 'Grátis' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Pro' })).toBeInTheDocument()
    expect(screen.getByText('Ilimitados')).toBeInTheDocument()
    expect(screen.getByText('Incluído')).toBeInTheDocument()
    expect(screen.getByText('Não incluído')).toBeInTheDocument()
  })
})

describe('NewsletterBanner', () => {
  it('valida consentimento e envia e-mail', () => {
    const onSubmit = vi.fn()
    render(
      <NewsletterBanner
        title="Newsletter"
        consentLabel="Aceito receber novidades"
        onSubmit={onSubmit}
      />,
    )

    const emailInput = screen.getByRole('textbox')
    fireEvent.change(emailInput, { target: { value: 'ana@exemplo.com' } })

    const checkbox = screen.getByRole('checkbox', { name: /Aceito receber novidades/i })
    fireEvent.click(checkbox)

    fireEvent.click(screen.getByRole('button', { name: 'Inscrever-se' }))

    expect(onSubmit).toHaveBeenCalledWith('ana@exemplo.com')
    expect(screen.getByRole('status')).toHaveTextContent('ana@exemplo.com')
  })
})

describe('StatsSection', () => {
  it('renderiza métricas com rótulos e descrições', () => {
    render(
      <StatsSection
        title="Métricas"
        items={[{ value: '99,9%', label: 'Disponibilidade', description: 'Nos últimos 12 meses' }]}
      />,
    )

    expect(screen.getByText('99,9%')).toBeInTheDocument()
    expect(screen.getByText('Disponibilidade')).toBeInTheDocument()
    expect(screen.getByText('Nos últimos 12 meses')).toBeInTheDocument()
  })
})

describe('CookieConsentBanner', () => {
  it('permite aceitar, rejeitar e personalizar preferências', () => {
    const onAcceptAll = vi.fn()
    const onRejectOptional = vi.fn()
    const onSavePreferences = vi.fn()

    render(
      <CookieConsentBanner
        description="Gerencie seus cookies."
        onAcceptAll={onAcceptAll}
        onRejectOptional={onRejectOptional}
        onSavePreferences={onSavePreferences}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Aceitar todos' }))
    expect(onAcceptAll).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Rejeitar opcionais' }))
    expect(onRejectOptional).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Personalizar' }))
    const marketingSwitch = screen.getByRole('switch', { name: /Cookies de marketing/i })
    fireEvent.click(marketingSwitch)

    fireEvent.click(screen.getByRole('button', { name: 'Salvar preferências' }))
    expect(onSavePreferences).toHaveBeenCalledWith({ analytics: true, marketing: true })
  })
})
