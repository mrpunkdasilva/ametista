import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { CodeBlock } from './code-block'

const sampleCode = `import { Badge } from '@opalacorp/ametista'

export function Status() {
  return <Badge tone="success">Active</Badge>
}`

describe('CodeBlock', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders code with filename, language badge, and passes axe-core', async () => {
    const { container } = render(
      <CodeBlock
        code={sampleCode}
        language="tsx"
        filename="src/components/status.tsx"
        showLineNumbers
        highlightLines={[4]}
      />,
    )

    expect(screen.getByText('src/components/status.tsx')).toBeInTheDocument()
    expect(screen.getByText('tsx')).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'src/components/status.tsx (tsx) code block' }),
    ).toHaveAttribute('tabindex', '0')
    expect(
      screen.getByText('return <Badge tone="success">Active</Badge>').parentElement,
    ).toHaveAttribute('data-highlighted', 'true')

    vi.useRealTimers()
    await expectNoA11yViolations(container)
  })

  it('copies the source code to clipboard and announces status cleanly', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const onCopy = vi.fn()

    render(<CodeBlock code={sampleCode} language="tsx" onCopy={onCopy} />)

    const copyButton = screen.getByRole('button', { name: 'Copy tsx' })
    expect(screen.getByRole('status')).toHaveTextContent('')

    await act(async () => {
      fireEvent.click(copyButton)
    })

    expect(writeText).toHaveBeenCalledWith(sampleCode)
    expect(onCopy).toHaveBeenCalledWith(sampleCode)
    expect(screen.getByRole('button', { name: 'Copied tsx' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard')

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(screen.getByRole('button', { name: 'Copy tsx' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('hides header when copyable is false and no filename or language is provided', () => {
    render(<CodeBlock code="npm install @opalacorp/ametista" copyable={false} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('npm install @opalacorp/ametista')).toBeInTheDocument()
  })
})
