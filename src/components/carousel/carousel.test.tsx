import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Carousel } from './carousel'
import { MediaGallery } from './media-gallery'
import { ParallaxCarousel } from './parallax-carousel'
import { StoryCarousel } from './story-carousel'

describe('Carousel', () => {
  it('renderiza itens, controles anterior/próximo e indicadores de página', () => {
    const onIndexChange = vi.fn()
    render(
      <Carousel
        ariaLabel="Carrossel de recursos"
        items={[<div key="1">Slide 1</div>, <div key="2">Slide 2</div>, <div key="3">Slide 3</div>]}
        onIndexChange={onIndexChange}
      />,
    )

    const region = screen.getByRole('region', { name: 'Carrossel de recursos' })
    expect(region).toBeInTheDocument()
    expect(screen.getByText('Slide 1')).toBeInTheDocument()

    const prevButton = screen.getByRole('button', { name: 'Item anterior' })
    const nextButton = screen.getByRole('button', { name: 'Próximo item' })
    expect(prevButton).toBeDisabled()
    expect(nextButton).toBeEnabled()

    fireEvent.click(nextButton)
    expect(onIndexChange).toHaveBeenCalledWith(1)
    expect(prevButton).toBeEnabled()

    const dot3 = screen.getByRole('button', { name: 'Ir para o item 3 de 3' })
    fireEvent.click(dot3)
    expect(onIndexChange).toHaveBeenCalledWith(2)
    expect(dot3).toHaveAttribute('aria-current', 'true')
    expect(nextButton).toBeDisabled()
  })

  it('navega com as setas do teclado', () => {
    const onIndexChange = vi.fn()
    render(
      <Carousel
        ariaLabel="Carrossel teclado"
        items={[<div key="1">A</div>, <div key="2">B</div>]}
        onIndexChange={onIndexChange}
      />,
    )

    const group = screen.getByRole('group', { name: 'Controles de Carrossel teclado' })
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onIndexChange).toHaveBeenCalledWith(1)

    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(onIndexChange).toHaveBeenCalledWith(0)
  })
})

describe('StoryCarousel', () => {
  it('renderiza histórias com badge e dispara seleção', () => {
    const onSelect = vi.fn()
    render(
      <StoryCarousel
        items={[
          { id: '1', title: 'Novidades', subtitle: 'Hoje', badge: 'Novo', active: true, onSelect },
          { id: '2', title: 'Guias', subtitle: 'Tokens' },
        ]}
      />,
    )

    const firstButton = screen.getByRole('button', { name: /Novidades/i })
    expect(firstButton).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Novo')).toBeInTheDocument()

    fireEvent.click(firstButton)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})

describe('MediaGallery', () => {
  it('exibe imagem principal e permite trocar pelas miniaturas', () => {
    const onSelect = vi.fn()
    const images = [
      { id: '1', src: '/img1.png', alt: 'Primeira foto' },
      { id: '2', src: '/img2.png', alt: 'Segunda foto' },
    ]

    render(<MediaGallery images={images} onSelect={onSelect} />)

    expect(screen.getByRole('img', { name: 'Primeira foto' })).toBeInTheDocument()
    expect(screen.getByText('1 / 2')).toBeInTheDocument()

    const thumb2 = screen.getByRole('button', { name: 'Ver imagem: Segunda foto' })
    fireEvent.click(thumb2)

    expect(screen.getByRole('img', { name: 'Segunda foto' })).toBeInTheDocument()
    expect(screen.getByText('2 / 2')).toBeInTheDocument()
    expect(onSelect).toHaveBeenCalledWith(1, images[1])

    fireEvent.click(screen.getByRole('button', { name: 'Aumentar zoom' }))
    expect(screen.getByText('150%')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Ampliar em tela cheia' }))
    expect(screen.getByRole('dialog')).toBeVisible()
  })
})

describe('ParallaxCarousel', () => {
  it('navega entre slides com sobreposição e atualiza o índice', () => {
    const onIndexChange = vi.fn()
    render(
      <ParallaxCarousel
        ariaLabel="Deck parallax"
        items={[<div key="1">Card 1</div>, <div key="2">Card 2</div>, <div key="3">Card 3</div>]}
        onIndexChange={onIndexChange}
      />,
    )

    const next = screen.getByRole('button', { name: 'Próximo item' })
    fireEvent.click(next)
    expect(onIndexChange).toHaveBeenCalledWith(1)
  })
})
