import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './avatar'

describe('Avatar', () => {
  it('renders initials from alt when src is omitted', () => {
    render(<Avatar alt="Maria Silva" />)
    expect(screen.getByRole('img', { name: 'Maria Silva' })).toHaveTextContent('MA')
  })

  it('does not throw when alt and initials are undefined at runtime', () => {
    const UnsafeAvatar = Avatar as unknown as (props: Record<string, unknown>) => React.ReactElement
    render(<UnsafeAvatar />)
    expect(screen.getByRole('img')).toBeInTheDocument()
  })
})
