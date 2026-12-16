import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TagInput } from './tag-input'

describe('TagInput', () => {
  it('adiciona tag ao pressionar Enter e limpa o campo', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<TagInput label="Tags" defaultTags={['Inicial']} onChange={onChange} />)

    const input = screen.getByLabelText('Tags')
    await user.type(input, 'NovaTag{Enter}')

    expect(screen.getByText('NovaTag')).toBeInTheDocument()
    expect(input).toHaveValue('')
    expect(onChange).toHaveBeenCalledWith(['Inicial', 'NovaTag'])
  })

  it('remove tag pelo botão de remoção e com Backspace quando vazio', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<TagInput label="Tags" defaultTags={['Um', 'Dois', 'Três']} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Remover tag Dois' }))
    expect(screen.queryByText('Dois')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(['Um', 'Três'])

    const input = screen.getByLabelText('Tags')
    await user.click(input)
    await user.keyboard('{Backspace}')
    expect(screen.queryByText('Três')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(['Um'])
  })

  it('respeita o limite maxTags', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<TagInput label="Tags" defaultTags={['A', 'B']} maxTags={2} onChange={onChange} />)

    const input = screen.getByLabelText('Tags')
    expect(input).toBeDisabled()
    await user.type(input, 'C{Enter}')
    expect(onChange).not.toHaveBeenCalled()
  })
})
