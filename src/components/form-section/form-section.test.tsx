import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Input } from '../input/input'
import { FormSection } from './form-section'

describe('FormSection', () => {
  it('renders a semantic fieldset and legend with description and passes axe-core', async () => {
    const { container } = render(
      <FormSection
        title="Personal details"
        description="Used to personalize your workspace profile."
      >
        <Input label="Full name" placeholder="Jane Doe" />
      </FormSection>,
    )

    const group = screen.getByRole('group', { name: 'Personal details' })
    expect(group.tagName).toBe('FIELDSET')
    expect(group).toHaveAccessibleDescription('Used to personalize your workspace profile.')
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('propagates disabled state to nested form controls', () => {
    render(
      <FormSection title="Billing address" disabled>
        <Input label="Postal code" />
      </FormSection>,
    )

    expect(screen.getByRole('group', { name: 'Billing address' })).toBeDisabled()
    expect(screen.getByLabelText('Postal code')).toBeDisabled()
  })

  it('announces group-level error via role="alert" and sets aria-invalid', async () => {
    const { container } = render(
      <FormSection title="Notification preferences" error="Select at least one channel.">
        <Input label="Email" />
      </FormSection>,
    )

    const group = screen.getByRole('group', { name: 'Notification preferences' })
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Select at least one channel.')

    await expectNoA11yViolations(container)
  })

  it('supports visually hidden legend while keeping accessible group name', async () => {
    const { container } = render(
      <FormSection title="Quick search filters" hideLegend variant="plain">
        <Input label="Keyword" />
      </FormSection>,
    )

    const group = screen.getByRole('group', { name: 'Quick search filters' })
    const legend = group.querySelector('legend')
    expect(legend).toHaveClass('sr-only')

    await expectNoA11yViolations(container)
  })

  it('applies responsive two-column grid when columns={2}', () => {
    const { container } = render(
      <FormSection title="Address" columns={2} variant="card">
        <Input label="City" />
        <Input label="State" />
      </FormSection>,
    )

    const fieldset = container.querySelector('fieldset')
    expect(fieldset).toHaveClass('bg-am-surface', 'shadow-am-sm')
    expect(fieldset?.querySelector('.grid')).toHaveClass('sm:grid-cols-2')
  })
})
