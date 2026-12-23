import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { expectNoA11yViolations } from '../../tests/a11y'
import { Button } from '../button/button'
import { Input } from '../input/input'
import { Form } from './form'

describe('Form', () => {
  it('renders a semantic form element with default stack layout and passes axe-core', async () => {
    const handleSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
    })

    const { container } = render(
      <Form aria-label="Contact form" onSubmit={handleSubmit}>
        <Input label="Name" name="name" />
        <Button type="submit">Send</Button>
      </Form>,
    )

    const form = screen.getByRole('form', { name: 'Contact form' })
    expect(form.tagName).toBe('FORM')
    expect(form).toHaveClass('flex', 'flex-col', 'gap-4', 'w-full')

    fireEvent.submit(form)
    expect(handleSubmit).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('supports inline layout, custom spacing, fullWidth={false}, and ref forwarding', () => {
    const ref = createRef<HTMLFormElement>()
    render(
      <Form
        ref={ref}
        aria-label="Search vehicles"
        layout="inline"
        spacing="sm"
        fullWidth={false}
        noValidate
      >
        <Input label="Model" name="model" />
      </Form>,
    )

    const form = screen.getByRole('form', { name: 'Search vehicles' })
    expect(ref.current).toBe(form)
    expect(form).toHaveClass('flex', 'flex-wrap', 'items-end', 'gap-3', 'w-auto')
    expect(form).toHaveAttribute('novalidate')
  })
})
