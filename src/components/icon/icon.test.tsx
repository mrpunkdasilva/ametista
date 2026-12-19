import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  AmetistaMarkIcon,
  ametistaIconCatalog,
  ConstructionHelmetIcon,
  LashIcon,
  PixIcon,
  PrescriptionIcon,
  WhatsAppIcon,
} from './ametista-icons'
import { createAmetistaIcon, Icon } from './icon'

describe('Icon', () => {
  it('exposes exactly 150 unique custom Ametista icons', () => {
    expect(ametistaIconCatalog).toHaveLength(150)

    const uniqueNames = new Set(ametistaIconCatalog.map((entry) => entry.name))
    expect(uniqueNames.size).toBe(150)
  })

  it('renders decorative icons with aria-hidden="true" and no img role', async () => {
    const { container } = render(<Icon icon={PixIcon} data-testid="pix-icon" />)

    const svg = screen.getByTestId('pix-icon')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).not.toHaveAttribute('role')

    await expectNoA11yViolations(container)
  })

  it('renders semantic icons with role="img" and aria-label when label is provided', async () => {
    const { container } = render(
      <Icon icon={WhatsAppIcon} label="Send order via WhatsApp" size="lg" tone="success" />,
    )

    const svg = screen.getByRole('img', { name: 'Send order via WhatsApp' })
    expect(svg).not.toHaveAttribute('aria-hidden')
    expect(svg).toHaveClass('size-6', 'text-am-success')

    await expectNoA11yViolations(container)
  })

  it('supports built-in Ametista icons, custom factory icons, and full 150-icon rendering', async () => {
    const CustomSparkIcon = createAmetistaIcon('CustomSparkIcon', () => (
      <path d="M12 3V21M3 12H21" />
    ))

    const { container } = render(
      <div>
        <Icon icon={AmetistaMarkIcon} label="Ametista mark" size="sm" tone="primary" />
        <Icon icon={CustomSparkIcon} label="Custom mark" size="xl" tone="warning" />
        <Icon icon={PrescriptionIcon} />
        <Icon icon={LashIcon} />
        <Icon icon={ConstructionHelmetIcon} />
        {ametistaIconCatalog.map((entry) => (
          <Icon key={entry.name} icon={entry.icon} size="sm" />
        ))}
      </div>,
    )

    expect(screen.getByRole('img', { name: 'Ametista mark' })).toHaveClass(
      'size-4',
      'text-am-primary',
    )
    expect(screen.getByRole('img', { name: 'Custom mark' })).toHaveClass(
      'size-8',
      'text-am-warning',
    )

    await expectNoA11yViolations(container)
  })
})
