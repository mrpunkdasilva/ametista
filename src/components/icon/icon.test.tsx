import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  AccessibilityIcon,
  AmetistaMarkIcon,
  ametistaIconCatalog,
  BotIcon,
  BrainCircuitIcon,
  ConstructionHelmetIcon,
  ContrastIcon,
  CpuIcon,
  GaugeIcon,
  GitBranchIcon,
  HistoryIcon,
  LashIcon,
  NetworkIcon,
  PaletteIcon,
  PixIcon,
  PrescriptionIcon,
  TerminalSquareIcon,
  TypeIcon,
  WandSparklesIcon,
  WhatsAppIcon,
  WorkflowIcon,
  ZapIcon,
} from './ametista-icons'
import { createAmetistaIcon, Icon } from './icon'

describe('Icon', () => {
  it('exposes exactly 265 unique custom Ametista icons', () => {
    expect(ametistaIconCatalog).toHaveLength(265)

    const uniqueNames = new Set(ametistaIconCatalog.map((entry) => entry.name))
    expect(uniqueNames.size).toBe(265)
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

  it('supports built-in Ametista icons, custom factory icons, and full 265-icon rendering', async () => {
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

  it('renders new AI, accessibility, and performance icons with WCAG 2.2 AA semantics', async () => {
    const { container } = render(
      <div>
        <Icon icon={AccessibilityIcon} label="Accessibility settings" />
        <Icon icon={BotIcon} label="AI assistant" />
        <Icon icon={BrainCircuitIcon} label="Neural reasoning" />
        <Icon icon={ContrastIcon} label="High contrast mode" />
        <Icon icon={CpuIcon} label="Compute usage" />
        <Icon icon={GaugeIcon} label="Performance score" />
        <Icon icon={GitBranchIcon} label="Version branch" />
        <Icon icon={HistoryIcon} label="Version history" />
        <Icon icon={NetworkIcon} label="Agent network" />
        <Icon icon={PaletteIcon} label="Theme palette" />
        <Icon icon={TerminalSquareIcon} label="Terminal" />
        <Icon icon={TypeIcon} label="Typography" />
        <Icon icon={WandSparklesIcon} label="Generate with AI" />
        <Icon icon={WorkflowIcon} label="Agent workflow" />
        <Icon icon={ZapIcon} label="Fast response" />
        <Icon icon={BotIcon} data-testid="decorative-bot" />
      </div>,
    )

    expect(screen.getByRole('img', { name: 'AI assistant' })).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('img', { name: 'Performance score' })).not.toHaveAttribute(
      'aria-hidden',
    )
    expect(screen.getByTestId('decorative-bot')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('decorative-bot')).not.toHaveAttribute('role')

    await expectNoA11yViolations(container)
  })
})
