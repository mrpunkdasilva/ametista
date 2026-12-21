import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { ImageGallery, type ImageGalleryItem } from './image-gallery'

const sampleImages: ImageGalleryItem[] = [
  {
    id: 'img-1',
    src: '/assets/gallery-1.jpg',
    alt: 'Ametista palette overview',
    caption: 'Primary light skin',
    width: 1200,
    height: 900,
  },
  {
    id: 'img-2',
    src: '/assets/gallery-2.jpg',
    alt: 'Midnight dark tokens',
    caption: 'Dark mode palette',
    width: 1200,
    height: 900,
  },
  {
    id: 'img-3',
    src: '/assets/gallery-3.jpg',
    alt: 'High contrast theme',
    caption: 'WCAG high-contrast surface',
    width: 1200,
    height: 900,
  },
]

describe('ImageGallery', () => {
  it('renders CLS-safe grid images with explicit dimensions and passes axe-core', async () => {
    const { container } = render(<ImageGallery images={sampleImages} showCaptions priorityFirst />)

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(3)
    expect(images[0]).toHaveAttribute('width', '1200')
    expect(images[0]).toHaveAttribute('height', '900')
    expect(images[0]).toHaveAttribute('loading', 'eager')
    expect(images[1]).toHaveAttribute('loading', 'lazy')
    expect(screen.getByText('Primary light skin')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('opens keyboard lightbox, navigates with Arrow/Home/End keys, and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onOpenChange = vi.fn()

    render(<ImageGallery images={sampleImages} onSelect={onSelect} onOpenChange={onOpenChange} />)

    const firstTrigger = screen.getByRole('button', {
      name: 'Open image 1 of 3: Ametista palette overview',
    })
    await user.click(firstTrigger)

    expect(onOpenChange).toHaveBeenCalledWith(true)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeVisible()
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    await expectNoA11yViolations(document.body)

    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    expect(onSelect).toHaveBeenLastCalledWith(1, sampleImages[1])

    fireEvent.keyDown(dialog, { key: 'End' })
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
    expect(onSelect).toHaveBeenLastCalledWith(2, sampleImages[2])

    fireEvent.keyDown(dialog, { key: 'Home' })
    expect(screen.getByText('1 / 3')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(firstTrigger).toHaveFocus()
  })

  it('renders graceful fallback when an image fails to load', async () => {
    const { container } = render(<ImageGallery images={[sampleImages[0]]} />)

    const img = screen.getByRole('img', { name: 'Ametista palette overview' })
    fireEvent.error(img)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Ametista palette overview')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})
