import { Select as SelectPrimitive } from '@base-ui/react/select'
import { CheckIcon, ChevronDownIcon } from '../icon'
import { cn } from '../../lib/cn'
import { Field } from '../field/field'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface SelectProps {
  label: string
  options: readonly SelectOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  placeholder?: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  name?: string
  id?: string
  className?: string
}

export function Select({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Selecione uma opção',
  hint,
  error,
  required,
  disabled,
  name,
  id,
  className,
}: SelectProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      {({ id: triggerId, describedBy, invalid, required: isRequired }) => (
        <SelectPrimitive.Root
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => onValueChange?.(next)}
          items={options.map((option) => ({
            label: option.label,
            value: option.value,
          }))}
          required={isRequired}
          disabled={disabled}
          name={name}
        >
          <SelectPrimitive.Trigger
            id={triggerId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={cn(
              'flex h-[var(--am-control-height)] w-full items-center justify-between gap-2 rounded-am-md border border-am-border bg-am-surface px-3.5 py-2 text-sm text-am-foreground shadow-am-sm transition-colors hover:border-am-muted data-[popup-open]:border-am-primary data-[disabled]:cursor-not-allowed data-[disabled]:bg-am-surface-muted/60 data-[disabled]:opacity-60 aria-[invalid=true]:border-am-danger',
              className,
            )}
          >
            <SelectPrimitive.Value placeholder={placeholder} />
            <SelectPrimitive.Icon aria-hidden="true">
              <ChevronDownIcon className="size-4 text-am-muted" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner sideOffset={6} className="z-50">
              <SelectPrimitive.Popup className="max-h-72 w-[var(--anchor-size)] min-w-[var(--anchor-size)] overflow-auto rounded-am-md border border-am-border bg-am-surface p-1 text-sm shadow-am-md">
                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-am-sm px-3 py-2.5 outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-am-surface-muted"
                  >
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator aria-hidden="true">
                      <CheckIcon className="size-4 text-am-primary" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      )}
    </Field>
  )
}
