import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HomeIcon } from '../icon'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Breadcrumb } from './breadcrumb'

const sampleItems = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'catalog', label: 'Catalog', href: '/catalog' },
  { id: 'electronics', label: 'Electronics', href: '/catalog/electronics' },
  { id: 'headphones', label: 'Noise-Canceling Headphones' },
]

describe('Breadcrumb', () => {
  it('renders a semantic nav landmark with ordered list and current page indicator', async () => {
    const { container } = render(<Breadcrumb items={sampleItems} />)

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(nav).toBeInTheDocument()

    const listItems = screen.getAllByRole('listitem')
    expect(listItems).toHaveLength(4)

    const current = screen.getByText('Noise-Canceling Headphones').closest('[aria-current]')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Catalog' })).toHaveAttribute('href', '/catalog')

    await expectNoA11yViolations(container)
  })

  it('supports explicit current item with href and icons', async () => {
    const { container } = render(
      <Breadcrumb
        label="Page trail"
        items={[
          { label: 'Home', href: '/', icon: <HomeIcon aria-hidden="true" className="size-4" /> },
          { label: 'Settings', href: '/settings', current: true },
        ]}
      />,
    )

    const nav = screen.getByRole('navigation', { name: 'Page trail' })
    expect(nav).toBeInTheDocument()

    const currentLink = screen.getByRole('link', { name: 'Settings' })
    expect(currentLink).toHaveAttribute('aria-current', 'page')

    await expectNoA11yViolations(container)
  })

  it('collapses middle items when maxItems is exceeded and expands on click', async () => {
    const user = userEvent.setup()
    const { container } = render(<Breadcrumb items={sampleItems} maxItems={3} />)

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Catalog' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Electronics' })).toBeInTheDocument()

    const expandButton = screen.getByRole('button', { name: 'Show full breadcrumb path' })
    await user.click(expandButton)

    expect(screen.getByRole('link', { name: 'Catalog' })).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('supports interactive button items without href and returns null for empty items', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    const { rerender, container } = render(
      <Breadcrumb items={[{ label: 'Workspace', onClick }, { label: 'Billing' }]} />,
    )

    await user.click(screen.getByRole('button', { name: 'Workspace' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<Breadcrumb items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
