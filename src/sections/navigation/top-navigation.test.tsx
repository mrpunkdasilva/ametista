import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TopNavigation } from './top-navigation'

describe('TopNavigation', () => {
  it('renderiza landmark nav com aria-current no item ativo e dispara onClick', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <TopNavigation
        label="Menu principal"
        items={[
          { id: 'home', label: 'Início', href: '#inicio', active: true },
          { id: 'docs', label: 'Docs', onClick: onSelect },
          { id: 'disabled', label: 'Bloqueado', href: '#off', disabled: true },
        ]}
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')

    const docsButton = screen.getByRole('button', { name: 'Docs' })
    await user.click(docsButton)
    expect(onSelect).toHaveBeenCalledTimes(1)

    const disabledButton = screen.getByRole('button', { name: 'Bloqueado' })
    expect(disabledButton).toBeDisabled()
  })
})
