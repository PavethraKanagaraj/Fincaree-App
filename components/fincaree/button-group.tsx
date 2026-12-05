'use client'

/**
 * Fincaree ButtonGroup
 *
 * Figma: optimized-DS-Master-File (E5zafpV6OaItL3sqbbHjSP), page "button Group" (9971:2269)
 *   ButtonGroup set:   Variant (hierarchy × colour) × State × Category × Has middle segment
 *   _Button group base: Position (Left / Middle / Right / Single)
 *
 * hierarchy → Figma hierarchy: primary | secondary | tertiary
 * color     → Figma colour:    brand | destructive | positive | white
 * state     → disabled and loading (Figma State)
 * category  → per segment: label, leading icon + label, or icon only (Figma Category)
 * position  → derived from the segment order (Figma Position)
 *
 * Colours come from the buttongroup/* tokens (app/globals.css, the .fc-btn-group[data-color][data-hierarchy] blocks).
 * The selected segment uses the same colour's Primary style.
 * Not in this version: the dropdown chevron and the tooltip overlay (Figma "Has dropdown" / "Has tooltip").
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

export type ButtonGroupHierarchy = 'primary' | 'secondary' | 'tertiary'
export type ButtonGroupColor = 'brand' | 'destructive' | 'positive' | 'white'

export interface ButtonGroupOption {
  /** Unique key used for selection */
  value: string
  /** Label text. Omit for an icon-only segment */
  label?: string
  /** Icon element. With a label it sits before the label; alone it makes an icon-only segment */
  icon?: React.ReactNode
  /** Disable this segment */
  disabled?: boolean
  /** Accessible name — required for icon-only segments */
  'aria-label'?: string
}

export interface ButtonGroupProps {
  /** Segments, in display order */
  options: ButtonGroupOption[]
  /** Controlled selected value */
  value?: string
  /** Initial selected value (uncontrolled) */
  defaultValue?: string
  /** Called with the new value when a segment is selected */
  onChange?: (value: string) => void
  /** Figma hierarchy */
  hierarchy?: ButtonGroupHierarchy
  /** Figma colour */
  color?: ButtonGroupColor
  /** Disables every segment */
  disabled?: boolean
  /** Loading state: segments keep their size, and the group ignores input (Figma State = Loading) */
  loading?: boolean
  className?: string
  /** Accessible name for the group */
  'aria-label'?: string
}

function positionOf(index: number, count: number): 'left' | 'middle' | 'right' | 'single' {
  if (count === 1) return 'single'
  if (index === 0) return 'left'
  if (index === count - 1) return 'right'
  return 'middle'
}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  (
    {
      options,
      value,
      defaultValue,
      onChange,
      hierarchy = 'secondary',
      color = 'brand',
      disabled: groupDisabled = false,
      loading = false,
      className,
      'aria-label': ariaLabel,
    },
    ref
  ) => {
    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = React.useState<string>(defaultValue ?? '')
    const selected = isControlled ? value : internalValue
    const inert = groupDisabled || loading

    function handleSelect(next: string) {
      if (!isControlled) setInternalValue(next)
      onChange?.(next)
    }

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        data-color={color}
        data-hierarchy={hierarchy}
        className={cn('fc-btn-group', className)}
      >
        {options.map((option, index) => {
          const hasLabel = Boolean(option.label)
          const iconOnly = !hasLabel && Boolean(option.icon)
          const leadingIcon = hasLabel && Boolean(option.icon)
          const isSelected = selected === option.value
          return (
            <button
              key={option.value}
              type="button"
              data-position={positionOf(index, options.length)}
              aria-pressed={isSelected}
              aria-label={option['aria-label'] ?? (iconOnly ? option.value : undefined)}
              disabled={inert || option.disabled}
              onClick={() => handleSelect(option.value)}
              className={cn(
                'fc-btn-group-item',
                iconOnly && 'fc-btn-group-item-icon-only',
                leadingIcon && 'fc-btn-group-item-leading',
              )}
            >
              {option.icon && (
                <span className="fc-btn-group-icon" aria-hidden="true">
                  {option.icon}
                </span>
              )}
              {hasLabel && <span>{option.label}</span>}
            </button>
          )
        })}
      </div>
    )
  }
)

ButtonGroup.displayName = 'ButtonGroup'
