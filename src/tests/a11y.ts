import axe from 'axe-core'
import { expect } from 'vitest'

export async function expectNoA11yViolations(element: Element = document.body) {
  const results = await axe.run(element, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    },
  })
  const summary = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
  )

  expect(summary, 'violações de acessibilidade').toEqual([])
}
