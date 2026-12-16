import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './card'

describe('Card', () => {
  it('renderiza como article por padrão e permite ajustar nível de título e forma', () => {
    render(
      <Card variant="filled" shape="square" orientation="horizontal" aria-label="Resumo">
        <Card.Header>
          <Card.Eyebrow>Categoria</Card.Eyebrow>
          <Card.Title as="h2">Título</Card.Title>
        </Card.Header>
        <Card.Content>Conteúdo</Card.Content>
      </Card>,
    )

    const article = screen.getByRole('article', { name: 'Resumo' })
    expect(article).toHaveClass('rounded-none', 'bg-am-surface-muted', 'sm:flex-row')
    expect(screen.getByText('Categoria')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Título' })).toBeInTheDocument()
  })

  it('renderiza MediaFrame com sobreposições acessíveis', () => {
    render(
      <Card>
        <Card.MediaFrame topLeft={<span>Novo</span>}>
          <Card.Media src="/exemplo.jpg" alt="Produto" width={640} height={360} />
        </Card.MediaFrame>
      </Card>,
    )

    expect(screen.getByText('Novo')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Produto' })).toBeInTheDocument()
  })

  it('configura mídia com atributos de performance para evitar CLS', () => {
    render(
      <Card>
        <Card.Media src="/exemplo.jpg" alt="Produto ilustrativo" width={640} height={360} />
      </Card>,
    )

    const img = screen.getByRole('img', { name: 'Produto ilustrativo' })
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveClass('aspect-video')
  })
})
