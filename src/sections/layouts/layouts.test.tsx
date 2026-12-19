import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BentoGrid } from './bento-grid'
import { PageShell } from './page-shell'
import { Section } from './section'
import { SplitLayout } from './split-layout'

describe('Layouts', () => {
  it('renderiza PageShell com main, sidebar e aside', () => {
    render(
      <PageShell sidebar={<div>Menu lateral</div>} aside={<div>Resumo</div>}>
        <h1>Painel</h1>
      </PageShell>,
    )

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { name: 'Painel' }),
    )
    expect(screen.getByText('Menu lateral')).toBeInTheDocument()
    expect(screen.getByText('Resumo')).toBeInTheDocument()
  })

  it('renderiza Section, SplitLayout e BentoGrid', () => {
    render(
      <Section eyebrow="Recursos" title="Grade">
        <SplitLayout primary={<div>Esquerda</div>} secondary={<div>Direita</div>} />
        <BentoGrid columns={2}>
          <BentoGrid.Item colSpan={2}>Item 1</BentoGrid.Item>
        </BentoGrid>
      </Section>,
    )

    expect(screen.getByRole('heading', { name: 'Grade' })).toBeInTheDocument()
    expect(screen.getByText('Esquerda')).toBeInTheDocument()
    expect(screen.getByText('Direita')).toBeInTheDocument()
    expect(screen.getByText('Item 1')).toBeInTheDocument()
  })
})
