import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { SearchBar } from './search-bar'

describe('SearchBar', () => {
  it('renders a search landmark with labeled input, submits query, and passes axe-core', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    const { container } = render(
      <SearchBar label="Search documentation" placeholder="Search docs..." onSearch={onSearch} />,
    )

    expect(screen.getByRole('search', { name: 'Search documentation' })).toBeInTheDocument()
    const input = screen.getByRole('searchbox', { name: 'Search documentation' })

    await user.type(input, 'accessibility')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(onSearch).toHaveBeenCalledWith('accessibility')
    await expectNoA11yViolations(container)
  })

  it('shows clear button when non-empty, clears value, and returns focus to input', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    const onChange = vi.fn()

    const { container } = render(
      <SearchBar
        label="Search items"
        defaultValue="tokens"
        clearLabel="Clear query"
        onClear={onClear}
        onChange={onChange}
      />,
    )

    const input = screen.getByRole('searchbox', { name: 'Search items' })
    const clearBtn = screen.getByRole('button', { name: 'Clear query' })

    await expectNoA11yViolations(container)

    await user.click(clearBtn)

    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(onChange).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Clear query' })).not.toBeInTheDocument()
  })

  it('clears value on Escape when input has text', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()

    render(<SearchBar label="Filter" defaultValue="ametista" onClear={onClear} />)

    const input = screen.getByRole('searchbox', { name: 'Filter' })
    input.focus()

    await user.keyboard('{Escape}')

    expect(input).toHaveValue('')
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('announces statusMessage politely when provided', () => {
    render(<SearchBar label="Search catalog" statusMessage="12 results found" />)

    expect(screen.getByRole('status')).toHaveTextContent('12 results found')
  })
})
