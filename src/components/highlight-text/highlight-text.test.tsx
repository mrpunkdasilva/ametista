import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { HighlightText } from './highlight-text'

describe('HighlightText', () => {
  it('highlights matching substrings with semantic <mark> and passes axe-core', async () => {
    const { container } = render(
      <HighlightText text="Ametista Design System components" query="design" />,
    )

    const marks = container.querySelectorAll('mark')
    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveTextContent('Design')
    expect(container.textContent).toBe('Ametista Design System components')

    await expectNoA11yViolations(container)
  })

  it('supports multiple query terms and prioritizes longer matches', () => {
    const { container } = render(
      <HighlightText
        text="Using React and React Router in TypeScript"
        query={['React', 'React Router', 'TypeScript']}
        variant="primary"
      />,
    )

    const marks = Array.from(container.querySelectorAll('mark')).map((node) => node.textContent)
    expect(marks).toEqual(['React', 'React Router', 'TypeScript'])
  })

  it('escapes regex metacharacters safely without crashing', () => {
    const { container } = render(
      <HighlightText text="Price: $49.90 (50% off) [promo]" query="$49.90 (50% off)" />,
    )

    const marks = container.querySelectorAll('mark')
    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveTextContent('$49.90 (50% off)')
  })

  it('respects caseSensitive and wholeWord options', () => {
    const { container, rerender } = render(
      <HighlightText text="Cat catalog scatter CAT" query="Cat" caseSensitive />,
    )
    expect(container.querySelectorAll('mark')).toHaveLength(1)
    expect(container.querySelector('mark')).toHaveTextContent('Cat')

    rerender(<HighlightText text="Cat catalog scatter CAT" query="cat" wholeWord />)
    const wholeWordMarks = Array.from(container.querySelectorAll('mark')).map(
      (node) => node.textContent,
    )
    expect(wholeWordMarks).toEqual(['Cat', 'CAT'])
  })

  it('renders plain text without <mark> when query is empty or whitespace', () => {
    const { container } = render(<HighlightText as="p" text="Unmatched content" query="   " />)

    expect(screen.getByText('Unmatched content').tagName).toBe('P')
    expect(container.querySelectorAll('mark')).toHaveLength(0)
  })
})
