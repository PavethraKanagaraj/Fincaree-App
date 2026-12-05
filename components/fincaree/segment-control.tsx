'use client'

/**
 * Fincaree SegmentControl
 *
 * Figma: optimized-DS-Master-File (E5zafpV6OaItL3sqbbHjSP), page "segment Control" (14014:3707)
 *   Segment Item set: Size (Small | Medium | Large) × State (Default | Active | Disabled), Label, Icon
 *   Track: 620 wide, item background fills the track; Track - Small/Medium/Large
 *
 * size     → Figma Size: sm (Small) | md (Medium) | lg (Large)
 * options  → segments; a segment shows a label, an icon, or both
 * selected → one segment is Active (value / defaultValue / onChange, controlled or not)
 * disabled → every segment is disabled (Track - Group Disabled); one option can be disabled too
 *
 * Colours come from the segmentcontrol/* tokens (app/globals.css, .fc-segment-*).
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

export type SegmentControlSize = 'sm' | 'md' | 'lg'

export interface SegmentControlOption {
  /** Unique key used for selection */
  value: string
  /** Label text */
  label?: string
  /** Icon element (sized by the control) */
  icon?: React.ReactNode
  /** A number shown after the label, e.g. how many items the segment holds */
  count?: number
  /** Disable this segment */
  disabled?: boolean
  /** Accessible name, needed for icon-only segments */
  'aria-label'?: string
}

export interface SegmentControlProps {
  /** Segments, in display order */
  options: SegmentControlOption[]
  /** Controlled selected value */
  value?: string
  /** Initial selected value (uncontrolled) */
  defaultValue?: string
  /** Called with the new value when a segment is selected */
  onChange?: (value: string) => void
  /** Figma Size */
  size?: SegmentControlSize
  /** Disables every segment */
  disabled?: boolean
  className?: string
  /** Accessible name for the control */
  'aria-label'?: string
}

export const SegmentControl = React.forwardRef<HTMLDivElement, SegmentControlProps>(
  (
    {
      options,
      value,
      defaultValue,
      onChange,
      size = 'md',
      disabled = false,
      className,
      'aria-label': ariaLabel,
    },
    ref
  ) => {
    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = React.useState<string>(defaultValue ?? '')
    const selected = isControlled ? value : internalValue

    function handleSelect(next: string) {
      if (!isControlled) setInternalValue(next)
      onChange?.(next)
    }

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        data-size={size}
        className={cn('fc-segment', className)}
      >
        {options.map((option) => {
          const isActive = selected === option.value
          const iconOnly = !option.label && Boolean(option.icon)
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              aria-label={option['aria-label'] ?? (iconOnly ? option.value : undefined)}
              disabled={disabled || option.disabled}
              data-active={isActive || undefined}
              onClick={() => handleSelect(option.value)}
              className={cn('fc-segment-item', iconOnly && 'fc-segment-item-icon-only')}
            >
              {option.icon && (
                <span className="fc-segment-icon" aria-hidden="true">
                  {option.icon}
                </span>
              )}
              {option.label && <span className="fc-segment-label">{option.label}</span>}
              {option.count !== undefined && <span className="fc-segment-count">{option.count}</span>}
            </button>
          )
        })}
      </div>
    )
  }
)

SegmentControl.displayName = 'SegmentControl'
