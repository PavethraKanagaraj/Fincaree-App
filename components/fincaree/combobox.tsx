'use client'
// Figma: E5zafpV6OaItL3sqbbHjSP  node: 9971:33409 (Dropdowns/select)
// Types: Search (single, typing filters the list, ⌘K focuses) and Tags (multiple,
// selected values are chips with ×, typing filters the list).
// Built on @base-ui/react/combobox; styled with the same .fc-select-* classes as
// SelectField so the menu rows, labels, hint and focus ring match.

import * as React from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Check, ChevronDown, Search as SearchIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SelectSize } from './select'

export interface ComboboxOption {
  /** Unique value */
  value: string
  /** Primary text (menu row, and the field text) */
  label: string
  /** Supporting text after the label, e.g. "@olivia". Also searched */
  secondary?: string
  /** Leading slot in the menu row (icon or avatar) */
  leading?: React.ReactNode
  /** Tags: short text shown on the chip (defaults to label) */
  chipLabel?: string
  /** Tags: leading slot inside the chip (e.g. a small avatar) */
  chipLeading?: React.ReactNode
  /** Figma menu item State=Disabled */
  disabled?: boolean
}

interface ComboboxShellProps {
  size?: SelectSize
  label?: string
  required?: boolean
  info?: string
  hint?: string
  error?: string
  disabled?: boolean
  /** Preview only: Focused look without focus */
  forceFocus?: boolean
  className?: string
}

interface ComboboxCommonProps extends ComboboxShellProps {
  options: ComboboxOption[]
  placeholder?: string
  /** Figma Search: ⌘K shortcut hint, and ⌘K / Ctrl+K focuses the field */
  shortcut?: string
  /** Leading icon in the field (e.g. the search icon) */
  leading?: React.ReactNode
  /** Figma menu item Type=Checkbox: a checkbox on each row instead of a check mark */
  checkbox?: boolean
  /** Controlled open (preview) and change handler */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

// ── Shell: label, field frame, hint ─────────────────────────────────────────

function ComboboxShell({
  size = 'sm',
  label,
  required,
  info,
  hint,
  error,
  disabled,
  forceFocus,
  className,
  inputRef,
  frameRef,
  shortcut,
  leading,
  children,
}: ComboboxShellProps & {
  inputRef: React.RefObject<HTMLInputElement | null>
  frameRef: React.RefObject<HTMLDivElement | null>
  shortcut?: string
  leading?: React.ReactNode
  children: React.ReactNode
}) {
  const uid = React.useId()
  const hintId = `${uid}-hint`
  const isError = Boolean(error)

  return (
    <div
      className={cn('fc-select-root', className)}
      data-error={isError || undefined}
      data-disabled={disabled || undefined}
    >
      {label && (
        <div className="fc-input-label-row">
          <span className="fc-input-label">{label}</span>
          {required && <span className="fc-input-required" aria-hidden="true">*</span>}
          {info && (
            <span className="fc-select-info" role="img" aria-label={info} title={info}>
              <CircleHelpIcon />
            </span>
          )}
        </div>
      )}
      <div
        ref={frameRef}
        className={cn('fc-select-trigger fc-combo', size === 'sm' ? 'fc-select-sm' : 'fc-select-md')}
        data-focus-preview={forceFocus || undefined}
        data-disabled={disabled || undefined}
        onMouseDown={(e) => {
          // Clicking the frame (not a chip ×, not the chevron) focuses the input
          if ((e.target as HTMLElement).closest('[data-combo-action]')) return
          if (!disabled && e.target !== inputRef.current) {
            e.preventDefault()
            inputRef.current?.focus()
          }
        }}
      >
        {leading && <span className="fc-select-leading" aria-hidden="true">{leading}</span>}
        {children}
        {shortcut && <span className="fc-select-shortcut" aria-hidden="true">{shortcut}</span>}
      </div>
      {(hint || error) && (
        <p id={hintId} className="fc-input-hint" data-error={isError || undefined}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

function CircleHelpIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  )
}

// ⌘K / Ctrl+K focuses the field (Figma Search shortcut hint)
function useShortcutFocus(ref: React.RefObject<HTMLInputElement | null>, enabled: boolean) {
  React.useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ref.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ref, enabled])
}

// ── Menu ────────────────────────────────────────────────────────────────────

function ComboboxMenu({
  options,
  size,
  checkbox,
  anchor,
}: {
  options: ComboboxOption[]
  size: SelectSize
  checkbox: boolean
  /** The field frame, so the menu matches its width and left edge */
  anchor: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <Combobox.Portal>
      <Combobox.Positioner anchor={anchor} sideOffset={4} align="start" className="z-[60]">
        <Combobox.Popup className="fc-select-popup fc-combo-popup" data-size={size}>
          <Combobox.Empty className="fc-combo-empty">No results</Combobox.Empty>
          <Combobox.List>
            {(value: string) => {
              const o = options.find((x) => x.value === value)
              if (!o) return null
              return (
              <Combobox.Item key={o.value} value={o.value} disabled={o.disabled} className={cn('fc-select-item', size === 'md' && 'fc-select-item-md')}>
                {o.leading}
                <span className="fc-select-item-texts">
                  <span className="fc-select-item-primary">{o.label}</span>
                  {o.secondary && <span className="fc-select-item-secondary">{o.secondary}</span>}
                </span>
                {checkbox ? (
                  <span className="fc-select-item-box" aria-hidden="true">
                    <Combobox.ItemIndicator className="fc-select-item-box-check">
                      <Check strokeWidth={3} />
                    </Combobox.ItemIndicator>
                  </span>
                ) : (
                  <Combobox.ItemIndicator className="fc-select-item-indicator">
                    <Check strokeWidth={2} />
                  </Combobox.ItemIndicator>
                )}
              </Combobox.Item>
              )
            }}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  )
}

// ── ComboboxSearch (single) ─────────────────────────────────────────────────

export interface ComboboxSearchProps extends ComboboxCommonProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
}

export function ComboboxSearch({
  options,
  placeholder = 'Search',
  shortcut,
  leading = <SearchIcon size={16} strokeWidth={1.5} />,
  value,
  defaultValue,
  onValueChange,
  checkbox,
  open,
  onOpenChange,
  ...shell
}: ComboboxSearchProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const frameRef = React.useRef<HTMLDivElement>(null)
  useShortcutFocus(inputRef, Boolean(shortcut))
  const text = React.useMemo(
    () => Object.fromEntries(options.map((o) => [o.value, [o.label, o.secondary].filter(Boolean).join(' ')])),
    [options],
  )

  return (
    <Combobox.Root<string>
      items={options.map((o) => o.value)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v ?? null)}
      itemToStringLabel={(v) => text[v] ?? v}
      open={open}
      onOpenChange={onOpenChange}
      disabled={shell.disabled}
    >
      <ComboboxShell {...shell} inputRef={inputRef} frameRef={frameRef} shortcut={shortcut} leading={leading}>
        <Combobox.Input
          ref={inputRef}
          className="fc-combo-input"
          placeholder={placeholder}
          aria-label={shell.label ?? placeholder}
        />
        <Combobox.Trigger className="fc-combo-trigger" data-combo-action="">
          <ChevronDown strokeWidth={1.5} aria-hidden="true" />
        </Combobox.Trigger>
      </ComboboxShell>
      <ComboboxMenu options={options} size={shell.size ?? 'sm'} checkbox={Boolean(checkbox)} anchor={frameRef} />
    </Combobox.Root>
  )
}

// ── ComboboxTags (multiple) ─────────────────────────────────────────────────

export interface ComboboxTagsProps extends ComboboxCommonProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export function ComboboxTags({
  options,
  placeholder = 'Search',
  shortcut,
  leading = <SearchIcon size={16} strokeWidth={1.5} />,
  value,
  defaultValue,
  onValueChange,
  checkbox,
  open,
  onOpenChange,
  ...shell
}: ComboboxTagsProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const frameRef = React.useRef<HTMLDivElement>(null)
  useShortcutFocus(inputRef, Boolean(shortcut))
  const byValue = React.useMemo(() => Object.fromEntries(options.map((o) => [o.value, o])), [options])
  const text = React.useMemo(
    () => Object.fromEntries(options.map((o) => [o.value, [o.label, o.secondary].filter(Boolean).join(' ')])),
    [options],
  )

  return (
    <Combobox.Root<string, true>
      multiple
      items={options.map((o) => o.value)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v ?? [])}
      itemToStringLabel={(v) => text[v] ?? v}
      open={open}
      onOpenChange={onOpenChange}
      disabled={shell.disabled}
    >
      <ComboboxShell {...shell} inputRef={inputRef} frameRef={frameRef} shortcut={shortcut} leading={leading}>
        <Combobox.Chips className="fc-combo-chips">
          <Combobox.Value>
            {(selected: string[]) => (
              <>
                {selected.map((v) => {
                  const o = byValue[v]
                  const name = o?.chipLabel ?? o?.label ?? v
                  return (
                    <Combobox.Chip key={v} className="fc-select-chip">
                      {o?.chipLeading}
                      <span>{name}</span>
                      <Combobox.ChipRemove
                        className="fc-select-chip-remove"
                        aria-label={`Remove ${name}`}
                        data-combo-action=""
                      >
                        <X strokeWidth={1.5} aria-hidden="true" />
                      </Combobox.ChipRemove>
                    </Combobox.Chip>
                  )
                })}
                <Combobox.Input
                  ref={inputRef}
                  className="fc-combo-input"
                  placeholder={selected.length === 0 ? placeholder : undefined}
                  aria-label={shell.label ?? placeholder}
                />
              </>
            )}
          </Combobox.Value>
        </Combobox.Chips>
        <Combobox.Trigger className="fc-combo-trigger" data-combo-action="">
          <ChevronDown strokeWidth={1.5} aria-hidden="true" />
        </Combobox.Trigger>
      </ComboboxShell>
      <ComboboxMenu options={options} size={shell.size ?? 'sm'} checkbox={Boolean(checkbox)} anchor={frameRef} />
    </Combobox.Root>
  )
}
