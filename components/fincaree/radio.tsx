'use client'

/**
 * Fincaree Radio Component
 *
 * Figma source: E5zafpV6OaItL3sqbbHjSP  node: 13621:3595 ("Radio base", page checkbox & radio button)
 * Variants: size (sm / md), checked, disabled
 * States are handled via CSS data attributes — no inline styles.
 *
 * Use inside a <fieldset> or alongside a RadioGroup for correct group semantics.
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: 'sm' | 'md'
  /** Optional label content, rendered after the control inside its <label> */
  children?: React.ReactNode
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, size = 'md', disabled, children, ...props }, ref) => {
    // The native input drives every visual state through CSS (:checked, :disabled,
    // :focus-visible), so clicks, keyboard arrows and other radios in the same
    // `name` group all update the drawing without any React state.
    return (
      <label className={cn('fc-checkbox-root', className)}>
        <input
          type="radio"
          ref={ref}
          disabled={disabled}
          className="fc-radio-input sr-only"
          {...props}
        />
        <span
          className={cn('fc-radio-control', `fc-radio-${size}`)}
          data-disabled={disabled || undefined}
          aria-hidden="true"
        >
          <span className={cn('fc-radio-indicator', `fc-radio-${size}`)} />
        </span>
        {children}
      </label>
    )
  }
)

Radio.displayName = 'Radio'
