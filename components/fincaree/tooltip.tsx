"use client";

/**
 * Fincaree Tooltip Component
 *
 * Figma source: E5zafpV6OaItL3sqbbHjSP — page "Tooltip"
 * Documented in design-system/collections/Components/Tooltip.md but not yet coded
 * until now. Built on @base-ui/react/tooltip (same primitive family as
 * Select/DropdownMenu/Tabs), styled with the Tooltip/* component tokens.
 *
 * Shows on hover AND keyboard focus by default (Base UI's built-in a11y
 * behavior) — covers both "hover to preview" and "focus via click/tab"
 * without separate logic for each.
 */

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "right",
  sideOffset = 8,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "relative z-[var(--z-tooltip)] rounded-[var(--radius-md)] px-3 py-2",
            "bg-[var(--tooltip-bg)] text-[var(--tooltip-text)]",
            "text-xs font-semibold leading-[18px] whitespace-nowrap",
            "shadow-[var(--shadow-md)]",
            "transition-opacity duration-100",
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            className
          )}
          {...props}
        >
          {children}
          {/* Figma Tooltip arrow: 16×6, same fill as the body. Points down for side="top". */}
          <TooltipPrimitive.Arrow
            className={cn(
              "flex text-[var(--tooltip-bg)]",
              "data-[side=top]:top-auto! data-[side=top]:bottom-[-6px]!",
              "data-[side=bottom]:bottom-auto! data-[side=bottom]:top-[-6px]! data-[side=bottom]:rotate-180",
              "data-[side=left]:right-auto! data-[side=left]:left-[-6px]! data-[side=left]:rotate-[-90deg]",
              "data-[side=right]:left-auto! data-[side=right]:right-[-6px]! data-[side=right]:rotate-90"
            )}
          >
            <svg width="16" height="6" viewBox="0 0 16 6" aria-hidden="true">
              <path d="M0 0H16L8 6Z" fill="currentColor" />
            </svg>
          </TooltipPrimitive.Arrow>
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent };
