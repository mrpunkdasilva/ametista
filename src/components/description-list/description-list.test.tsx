import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { DescriptionList } from './description-list'

describe('DescriptionList', () => {
  it('renders semantic dl/dt/dd items and passes axe-core', async () => {
    const { container } = render(
      <DescriptionList
        aria-label="Account metadata"
        bordered
        items={[
          { id: 'org', term: 'Organization', details: 'Opala Consultoria' },
          { id: 'plan', term: 'Plan', details: 'Enterprise', description: 'Annual billing' },
          { id: 'notes', term: 'Notes', details: null },
        ]}
      />,
    )

    const dl = container.querySelector('dl')
    expect(dl).toBeInTheDocument()
    expect(container.querySelectorAll('dt')).toHaveLength(3)
    expect(container.querySelectorAll('dd')).toHaveLength(3)
    expect(screen.getByText('Opala Consultoria')).toBeInTheDocument()
    expect(screen.getByText('Annual billing')).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('supports declarative subcomponents and grid layout', async () => {
    const { container } = render(
      <DescriptionList layout="grid" columns={2} bordered aria-label="Deployment summary">
        <DescriptionList.Item>
          <DescriptionList.Term>Environment</DescriptionList.Term>
          <DescriptionList.Details>Production</DescriptionList.Details>
        </DescriptionList.Item>
        <DescriptionList.Item>
          <DescriptionList.Term>Region</DescriptionList.Term>
          <DescriptionList.Details>sa-east-1</DescriptionList.Details>
        </DescriptionList.Item>
      </DescriptionList>,
    )

    expect(screen.getByText('Environment')).toBeInTheDocument()
    expect(screen.getByText('Production')).toBeInTheDocument()
    expect(screen.getByText('sa-east-1')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('copies copyable item value to clipboard and announces status politely', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    const { container } = render(
      <DescriptionList
        items={[
          {
            id: 'api-key',
            term: 'Tenant ID',
            details: 'org_9281_ametista',
            copyable: true,
            copyLabel: 'Copy tenant ID',
          },
        ]}
      />,
    )

    const copyBtn = screen.getByRole('button', { name: 'Copy tenant ID' })
    await user.click(copyBtn)

    expect(writeText).toHaveBeenCalledWith('org_9281_ametista')
    expect(screen.getByRole('status')).toHaveTextContent('Copy tenant ID: copied')

    await expectNoA11yViolations(container)
  })
})
