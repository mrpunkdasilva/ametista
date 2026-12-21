import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, useContext, useId, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon, LockIcon } from '../icon'

export const authCardVariants = cva('w-full text-am-foreground', {
  variants: {
    variant: {
      elevated: 'rounded-am-lg border border-am-border bg-am-surface shadow-am-md',
      outlined: 'rounded-am-lg border border-am-border bg-am-surface',
      ghost: 'rounded-am-lg border border-transparent bg-transparent',
    },
    size: {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
    },
  },
  defaultVariants: {
    variant: 'elevated',
    size: 'md',
  },
})

interface AuthCardContextValue {
  titleId: string
  descriptionId: string
}

const AuthCardContext = createContext<AuthCardContextValue | null>(null)

export interface AuthCardAlert {
  tone?: 'info' | 'success' | 'warning' | 'danger'
  message: string
}

export interface AuthCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof authCardVariants> {
  /** Semantic container element. */
  as?: 'section' | 'article' | 'div'
  /** Optional brand mark or logo rendered above the heading. */
  brand?: ReactNode
  /** Main authentication heading text. */
  title?: ReactNode
  /** Heading tag level for document outline alignment. */
  headingAs?: 'h1' | 'h2' | 'h3'
  /** Supporting subtitle explaining the authentication step. */
  description?: ReactNode
  /** Optional inline status or error banner. */
  alert?: AuthCardAlert
  /** Optional alternative sign-in methods (passkeys, magic links, SSO) supporting WCAG 3.3.8. */
  providers?: ReactNode
  /** Label shown inside the divider when `providers` is supplied. */
  providersDividerLabel?: string
  /** Optional footer links or secondary actions (e.g. create account, help). */
  footer?: ReactNode
  /** Optional calm security/privacy reassurance line rendered at the bottom. */
  securityNote?: string
}

const alertTones = {
  info: {
    classes: 'border-am-border bg-am-surface-muted text-am-foreground',
    Icon: InfoIcon,
    role: 'status' as const,
  },
  success: {
    classes: 'border-am-success bg-am-success-surface text-am-success',
    Icon: CheckCircleIcon,
    role: 'status' as const,
  },
  warning: {
    classes: 'border-am-warning bg-am-warning-surface text-am-warning',
    Icon: AlertTriangleIcon,
    role: 'status' as const,
  },
  danger: {
    classes: 'border-am-danger bg-am-danger-surface text-am-danger',
    Icon: AlertCircleIcon,
    role: 'alert' as const,
  },
}

/**
 * Structured authentication card container supporting credential forms,
 * passwordless/passkey alternatives (WCAG 2.2 AA 3.3.8), inline feedback alerts,
 * and composable subcomponents.
 */
function AuthCardRoot({
  as: Component = 'section',
  variant = 'elevated',
  size = 'md',
  brand,
  title,
  headingAs = 'h1',
  description,
  alert,
  providers,
  providersDividerLabel = 'or continue with',
  footer,
  securityNote,
  className,
  children,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}: AuthCardProps) {
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descriptionId = `${baseId}-desc`

  const resolvedLabelledBy = ariaLabelledBy ?? (title ? titleId : undefined)
  const resolvedDescribedBy = ariaDescribedBy ?? (description ? descriptionId : undefined)

  return (
    <AuthCardContext.Provider value={{ titleId, descriptionId }}>
      <Component
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={resolvedDescribedBy}
        className={cn(
          authCardVariants({ variant, size }),
          'flex flex-col gap-5 p-6 sm:p-8',
          className,
        )}
        {...props}
      >
        {brand || title || description ? (
          <AuthCardHeader>
            {brand ? <div className="mb-1">{brand}</div> : null}
            {title ? <AuthCardTitle as={headingAs}>{title}</AuthCardTitle> : null}
            {description ? <AuthCardDescription>{description}</AuthCardDescription> : null}
          </AuthCardHeader>
        ) : null}

        {alert ? (
          <AuthCardAlertBanner tone={alert.tone}>{alert.message}</AuthCardAlertBanner>
        ) : null}

        {children}

        {providers ? (
          <>
            <AuthCardDivider label={providersDividerLabel} />
            <div className="flex flex-col gap-2.5">{providers}</div>
          </>
        ) : null}

        {footer ? <AuthCardFooter>{footer}</AuthCardFooter> : null}

        {securityNote ? (
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-am-muted">
            <LockIcon aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{securityNote}</span>
          </p>
        ) : null}
      </Component>
    </AuthCardContext.Provider>
  )
}

function AuthCardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />
}

export interface AuthCardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3'
}

function AuthCardTitle({
  as: Heading = 'h1',
  id,
  className,
  children,
  ...props
}: AuthCardTitleProps) {
  const ctx = useContext(AuthCardContext)
  return (
    <Heading
      id={id ?? ctx?.titleId}
      className={cn(
        'text-2xl leading-tight font-bold tracking-tight text-am-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </Heading>
  )
}

function AuthCardDescription({ id, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useContext(AuthCardContext)
  return (
    <p
      id={id ?? ctx?.descriptionId}
      className={cn('text-sm leading-relaxed text-am-muted', className)}
      {...props}
    />
  )
}

export interface AuthCardAlertBannerProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'info' | 'success' | 'warning' | 'danger'
}

function AuthCardAlertBanner({
  tone = 'info',
  className,
  children,
  ...props
}: AuthCardAlertBannerProps) {
  const config = alertTones[tone]
  const Icon = config.Icon

  return (
    <div
      role={config.role}
      className={cn(
        'flex items-start gap-2.5 rounded-am-md border px-3.5 py-2.5 text-sm font-medium',
        config.classes,
        className,
      )}
      {...props}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 flex-1">{children}</span>
    </div>
  )
}

function AuthCardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-4', className)} {...props} />
}

export interface AuthCardDividerProps extends HTMLAttributes<HTMLDivElement> {
  label?: string
}

function AuthCardDivider({ label = 'or', className, ...props }: AuthCardDividerProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      className={cn('flex items-center gap-3 text-xs font-medium text-am-muted', className)}
      {...props}
    >
      <span aria-hidden="true" className="h-px flex-1 bg-am-border" />
      <span aria-hidden="true">{label}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-am-border" />
    </div>
  )
}

function AuthCardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <footer
      className={cn(
        'flex flex-col gap-2 border-t border-am-border pt-4 text-center text-sm text-am-muted',
        className,
      )}
      {...props}
    />
  )
}

export const AuthCard = Object.assign(AuthCardRoot, {
  Header: AuthCardHeader,
  Title: AuthCardTitle,
  Description: AuthCardDescription,
  Alert: AuthCardAlertBanner,
  Content: AuthCardContent,
  Divider: AuthCardDivider,
  Footer: AuthCardFooter,
})

export {
  AuthCardAlertBanner,
  AuthCardContent,
  AuthCardDescription,
  AuthCardDivider,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardTitle,
}
