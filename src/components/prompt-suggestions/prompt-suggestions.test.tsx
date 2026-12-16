import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PromptSuggestions } from './prompt-suggestions'

describe('PromptSuggestions', () => {
  it('renderiza grupo acessível e dispara onSelect ao clicar', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <PromptSuggestions
        items={[
          { id: 'summary', label: 'Resumir texto' },
          { id: 'review', label: 'Revisar clareza', disabled: true },
        ]}
        onSelect={onSelect}
      />,
    )

    const group = screen.getByRole('group', { name: 'Sugestões de prompt' })
    expect(group).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Resumir texto' }))
    expect(onSelect).toHaveBeenCalledWith({ id: 'summary', label: 'Resumir texto' })

    expect(screen.getByRole('button', { name: 'Revisar clareza' })).toBeDisabled()
  })
})
