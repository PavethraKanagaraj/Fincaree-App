"use client";

import { Menu } from "@base-ui/react/menu";
import { ListFilter } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/fincaree/dropdown-menu";
import { type FilterOption, type MeetingFilterKey } from "./filters";

/* A table column header that filters its column. One menu can hold more
   than one filter (Meeting = type and mode). */

export interface ColumnFilterSection {
  filterKey: MeetingFilterKey;
  label: string;
  value: string;
  options: FilterOption[];
}

export function ColumnFilter({
  title,
  sections,
  onChange,
}: {
  title: string;
  sections: ColumnFilterSection[];
  onChange: (key: MeetingFilterKey, value: string) => void;
}) {
  const applied = sections.flatMap((s) => {
    const option = s.options.find((o) => o.value === s.value);
    return option ? [option.label] : [];
  });
  const active = applied.length > 0;

  return (
    <DropdownMenu>
      <Menu.Trigger
        className={cn(
          "-mx-1.5 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-1.5 py-1 text-xs font-semibold uppercase tracking-wide cursor-pointer",
          "hover:bg-[var(--bg-secondary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring-border-primary)]",
          active ? "text-[var(--text-brand-primary)]" : "text-[var(--text-tertiary)]"
        )}
        aria-label={active ? `Filter ${title}, showing ${applied.join(", ")}` : `Filter ${title}`}
      >
        {title}
        <ListFilter size={12} strokeWidth={active ? 2.5 : 1.75} aria-hidden="true" />
        {active && <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[var(--bg-brand-primary)]" />}
      </Menu.Trigger>
      <DropdownMenuContent alignment="start">
        {sections.map((section, index) => (
          <DropdownMenuGroup key={section.filterKey}>
            {index > 0 && <DropdownMenuSeparator />}
            {sections.length > 1 && <DropdownMenuGroupLabel>{section.label}</DropdownMenuGroupLabel>}
            <DropdownMenuRadioGroup
              value={section.value}
              onValueChange={(v) => onChange(section.filterKey, v as string)}
              aria-label={section.label}
            >
              <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
              {section.options.map((o) => (
                <DropdownMenuRadioItem key={o.value} value={o.value}>{o.label}</DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
