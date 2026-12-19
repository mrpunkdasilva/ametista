import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from '../../components/button/button'
import { Hero } from './hero'

describe('Hero', () => {
  it('renderiza título, anúncio, estatísticas, descrição e ações no layout split', () => {
    render(
      <Hero layout="split">
        <Hero.Content layout="split">
          <Hero.Announcement href="#release" badge="Novo">
            Versão 0.2
          </Hero.Announcement>
          <Hero.Eyebrow>Lançamento</Hero.Eyebrow>
          <Hero.Title>Design System Ametista</Hero.Title>
          <Hero.Description>Componentes acessíveis e rápidos.</Hero.Description>
          <Hero.Actions>
            <Button>Começar</Button>
          </Hero.Actions>
          <Hero.Stats items={[{ label: 'Componentes', value: '35+' }]} />
        </Hero.Content>
        <Hero.Media layout="split">
          <img src="/preview.png" alt="Prévia do sistema" />
        </Hero.Media>
      </Hero>,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Design System Ametista' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Versão 0\.2/i })).toHaveAttribute('href', '#release')
    expect(screen.getByText('35+')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Começar' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Prévia do sistema' })).toBeInTheDocument()
  })
})
