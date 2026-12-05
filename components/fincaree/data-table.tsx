'use client'

/**
 * Fincaree Data Table — a table that stays usable at any size.
 *
 * Search box + filters on top, the rows in the middle, and a
 * "Showing 9–14 of 14" footer with Previous / Next below. Search, filters and
 * paging all happen here, so a page only describes its columns and filters.
 *
 * Sourcing: shadcn Table (components/ui/table) for the markup, with Fincaree
 * Input, Select, Tabs and Button on top. No new visual language.
 *
 * Filters come in two kinds: `tabs` for a few short options (All / In
 * progress / Finished) and `select` for longer lists (every action type).
 * Every filter starts at "all"; each option decides which rows it keeps.
 */

import * as React from 'react'
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, ListFilter, Search, X } from 'lucide-react'
import { Button } from '@/components/fincaree/button'
import { Input } from '@/components/fincaree/input'
import { SelectField, SelectItem } from '@/components/fincaree/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/fincaree/tabs'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

export const ALL = 'all'

export interface DataTableColumn<T> {
  id: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  /** Width class for the column, e.g. "w-28". Leave out to let it take the rest. */
  width?: string
  /** Extra classes for the body cells, e.g. "whitespace-nowrap". */
  className?: string
  /** Puts a filter in this column's header. Same rules as `filters`: starts at "all", each option keeps some rows. */
  filter?: Omit<DataTableFilter<T>, 'id' | 'kind' | 'width'>
  /** Lets the header sort the rows. `compare` orders ascending; labels describe the two directions, e.g. "A to Z" / "Z to A". */
  sort?: { compare: (a: T, b: T) => number; labels?: [string, string] }
  /** Puts a search box in this column's header menu, looking only at this column's text. */
  search?: { placeholder: string; getText: (row: T) => string[] }
}

export interface DataTableFilter<T> {
  id: string
  kind: 'tabs' | 'select'
  /** Visible label (select) and accessible name (both). */
  label: string
  /** Options other than "all". */
  options: { value: string; label: string }[]
  /** Label of the "all" option, e.g. "All actions". */
  allLabel?: string
  /** Width class for a select, e.g. "w-[220px]". */
  width?: string
  /** True when `row` belongs under the chosen option. */
  match: (row: T, value: string) => boolean
}

export interface DataTableSearch<T> {
  label?: string
  placeholder: string
  /** Every piece of text on a row that the search should look in. */
  getText: (row: T) => string[]
  /** Width class, e.g. "w-[280px]". */
  width?: string
}

export interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string
  search?: DataTableSearch<T>
  /** Controlled search text. Pass it (with `onQueryChange`) to draw the search box yourself, elsewhere on the page. The toolbar then leaves it out. */
  query?: string
  onQueryChange?: (query: string) => void
  filters?: DataTableFilter<T>[]
  pageSize?: number
  /** What the rows are, plural, for the footer and empty state: "leads", "entries". */
  noun?: string
  emptyMessage?: string
  /** Aligned to the right of the toolbar. Gets the filtered rows, for things like export. */
  toolbarEnd?: (state: { filtered: T[]; isFiltered: boolean }) => React.ReactNode
  /** Drop the outer border and radius, for use inside a panel that already has them. */
  bare?: boolean
  /** Makes each row open something. The row becomes clickable and reachable by keyboard (Enter). */
  onRowClick?: (row: T) => void
  /** With onRowClick: which rows open something. Leave out to make every row clickable. */
  isRowClickable?: (row: T) => boolean
  /** Accessible name for the table. */
  'aria-label'?: string
  className?: string
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  search,
  query: controlledQuery,
  onQueryChange,
  filters = [],
  pageSize = 15,
  noun = 'rows',
  emptyMessage,
  toolbarEnd,
  bare = false,
  onRowClick,
  isRowClickable,
  className,
  ...rest
}: DataTableProps<T>) {
  const [ownQuery, setOwnQuery] = React.useState('')
  const external = controlledQuery !== undefined
  const query = external ? controlledQuery : ownQuery
  const setQuery = (v: string) => (external ? onQueryChange?.(v) : setOwnQuery(v))
  const [values, setValues] = React.useState<Record<string, string>>({})
  const [page, setPage] = React.useState(0)

  const [colQueries, setColQueries] = React.useState<Record<string, string>>({})
  const [sort, setSort] = React.useState<{ id: string; dir: 'asc' | 'desc' } | null>(null)
  const valueOf = (id: string) => values[id] ?? ALL
  const q = query.trim().toLowerCase()

  const allFilters = [
    ...filters,
    ...columns.flatMap((c) => (c.filter ? [{ ...c.filter, id: c.id }] : [])),
  ]
  const colSearches = columns.filter((c) => c.search && (colQueries[c.id] ?? '').trim())
  const matched = rows.filter(
    (row) =>
      (!q || !search || search.getText(row).some((t) => t.toLowerCase().includes(q))) &&
      colSearches.every((c) => c.search!.getText(row).some((t) => t.toLowerCase().includes(colQueries[c.id].trim().toLowerCase()))) &&
      allFilters.every((f) => valueOf(f.id) === ALL || f.match(row, valueOf(f.id)))
  )
  const sortCol = sort ? columns.find((c) => c.id === sort.id) : undefined
  const filtered =
    sort && sortCol?.sort
      ? [...matched].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * sortCol.sort!.compare(a, b))
      : matched
  const isFiltered = Boolean(q) || colSearches.length > 0 || allFilters.some((f) => valueOf(f.id) !== ALL)

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const from = safePage * pageSize
  const pageRows = filtered.slice(from, from + pageSize)

  const setFilter = (id: string, value: string) => {
    setValues((v) => ({ ...v, [id]: value }))
    setPage(0)
  }
  const clear = () => {
    setQuery('')
    setValues({})
    setColQueries({})
    setPage(0)
  }

  const hasToolbar = (Boolean(search) && !external) || filters.length > 0 || Boolean(toolbarEnd) || isFiltered
  const edge = (i: number) =>
    cn('px-3 py-3', i === 0 && 'px-5', i === columns.length - 1 && 'pr-5')

  return (
    <div className={cn(!bare && 'space-y-4', className)}>
      {hasToolbar && (
        <div className={cn('flex flex-wrap items-end gap-3', bare && 'px-5 pb-3')}>
          {search && !external && (
            <div className={search.width ?? 'w-[240px]'}>
              <Input
                size="sm"
                label={search.label}
                aria-label={search.label ?? search.placeholder}
                placeholder={search.placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(0)
                }}
                leadingIcon={<Search size={14} strokeWidth={1.75} />}
              />
            </div>
          )}

          {filters.map((f) =>
            f.kind === 'tabs' ? (
              <Tabs key={f.id} value={valueOf(f.id)} onValueChange={(v) => setFilter(f.id, v as string)} variant="pill">
                <TabsList aria-label={f.label}>
                  <TabsTrigger value={ALL}>{f.allLabel ?? 'All'}</TabsTrigger>
                  {f.options.map((o) => (
                    <TabsTrigger key={o.value} value={o.value}>
                      {o.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            ) : (
              <div key={f.id} className={f.width ?? 'w-[180px]'}>
                <SelectField
                  size="sm"
                  label={f.label}
                  value={valueOf(f.id)}
                  items={Object.fromEntries([[ALL, f.allLabel ?? 'All'], ...f.options.map((o) => [o.value, o.label])])}
                  onValueChange={(v: unknown) => setFilter(f.id, v as string)}
                >
                  <SelectItem value={ALL}>{f.allLabel ?? 'All'}</SelectItem>
                  {f.options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectField>
              </div>
            )
          )}

          {isFiltered && (
            <Button variant="tertiary" size="sm" leadingIcon={<X size={14} strokeWidth={1.75} />} onClick={clear}>
              Clear filters
            </Button>
          )}

          {toolbarEnd && <div className="ml-auto">{toolbarEnd({ filtered, isFiltered })}</div>}
        </div>
      )}

      <div
        className={cn(
          'overflow-hidden bg-[var(--bg-primary)]',
          bare ? 'border-t border-[var(--border-tertiary)]' : 'rounded-[var(--radius-xl)] border border-[var(--border-tertiary)]'
        )}
      >
        <Table aria-label={rest['aria-label']}>
          <TableHeader>
            <TableRow>
              {columns.map((c, i) => (
                <TableHead key={c.id} className={cn(edge(i), 'text-xs font-medium text-[var(--text-tertiary)]', c.width)}>
                  {c.filter || c.sort || c.search ? (
                    <div className="flex items-center gap-1.5">
                      {c.header}
                      <ColumnMenu
                        column={c}
                        filterValue={valueOf(c.id)}
                        onFilter={(v) => setFilter(c.id, v)}
                        query={colQueries[c.id] ?? ''}
                        onQuery={(v) => {
                          setColQueries((m) => ({ ...m, [c.id]: v }))
                          setPage(0)
                        }}
                        dir={sort?.id === c.id ? sort.dir : null}
                        onSort={(dir) => {
                          setSort(dir ? { id: c.id, dir } : null)
                          setPage(0)
                        }}
                      />
                    </div>
                  ) : (
                    c.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((row) => (
              <TableRow
                key={getRowId(row)}
                {...(onRowClick && (!isRowClickable || isRowClickable(row))
                  ? {
                      tabIndex: 0,
                      onClick: () => onRowClick(row),
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault()
                          onRowClick(row)
                        }
                      },
                    }
                  : {})}
                className={cn(
                  onRowClick &&
                    (!isRowClickable || isRowClickable(row)) &&
                    'cursor-pointer transition-colors hover:bg-[color-mix(in_srgb,var(--bg-secondary)_40%,transparent)] focus-visible:outline-none focus-visible:bg-[var(--bg-secondary)]'
                )}
              >
                {columns.map((c, i) => (
                  <TableCell key={c.id} className={cn(edge(i), c.className)}>
                    {c.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="px-5 py-10 text-center text-sm text-[var(--text-tertiary)]">
                  {emptyMessage ?? `No ${noun} match.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-tertiary)] px-5 py-3">
          <p aria-live="polite" className="text-xs tabular-nums text-[var(--text-secondary)]">
            {filtered.length === 0
              ? `0 ${noun}`
              : `Showing ${from + 1}–${from + pageRows.length} of ${filtered.length}${isFiltered ? ` (filtered from ${rows.length})` : ''}`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              iconOnly
              aria-label="Previous page"
              leadingIcon={<ChevronLeft size={14} strokeWidth={2} />}
              disabled={safePage === 0}
              onClick={() => setPage(safePage - 1)}
            />
            <span className="text-xs tabular-nums text-[var(--text-secondary)]">
              Page {safePage + 1} of {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              iconOnly
              aria-label="Next page"
              leadingIcon={<ChevronRight size={14} strokeWidth={2} />}
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage(safePage + 1)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/* The menu icon in a column header: sort, search and filter for that column. A dot says the column is filtering; an arrow says it is sorted. */
function ColumnMenu<T>({
  column,
  filterValue,
  onFilter,
  query,
  onQuery,
  dir,
  onSort,
}: {
  column: DataTableColumn<T>
  filterValue: string
  onFilter: (value: string) => void
  query: string
  onQuery: (value: string) => void
  dir: 'asc' | 'desc' | null
  onSort: (dir: 'asc' | 'desc' | null) => void
}) {
  const [open, setOpen] = React.useState(false)
  const { filter, sort, search } = column
  const name = typeof column.header === 'string' ? column.header : filter?.label ?? column.id
  const filtering = (filter ? filterValue !== ALL : false) || query.trim() !== ''
  const active = filtering || dir !== null
  const Icon = dir === 'asc' ? ArrowUp : dir === 'desc' ? ArrowDown : ListFilter
  const options = filter ? [{ value: ALL, label: filter.allLabel ?? 'All' }, ...filter.options] : []
  const row =
    'flex w-full items-center justify-between gap-2 rounded-[var(--radius-md)] px-2 py-1.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] focus-visible:outline-none focus-visible:bg-[var(--bg-secondary)]'
  const tick = <Check size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--icon-brand-primary)]" />
  const heading = 'px-2 pb-1 pt-1.5 text-xs font-medium text-[var(--text-tertiary)]'
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${name}: ${[sort && 'sort', search && 'search', filter && 'filter'].filter(Boolean).join(', ')}${active ? ' (active)' : ''}`}
        className={cn(
          'relative inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-md)] transition-colors hover:bg-[var(--bg-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-brand-secondary)]',
          active ? 'text-[var(--icon-brand-primary)]' : 'text-[var(--icon-tertiary)]'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        {filtering && <span aria-hidden="true" className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-[var(--icon-brand-primary)]" />}
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="w-56 p-1.5">
        {sort && (
          <div>
            <p className={heading}>Sort</p>
            {(['asc', 'desc'] as const).map((d, i) => (
              <button key={d} type="button" className={row} onClick={() => { onSort(dir === d ? null : d); setOpen(false) }}>
                <span className="inline-flex items-center gap-2">
                  {d === 'asc' ? <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--icon-tertiary)]" /> : <ArrowDown size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--icon-tertiary)]" />}
                  {sort.labels?.[i] ?? (d === 'asc' ? 'Low to high' : 'High to low')}
                </span>
                {dir === d && tick}
              </button>
            ))}
          </div>
        )}
        {search && (
          <div className="px-0.5 pb-1">
            <p className={heading}>Search</p>
            <Input
              size="sm"
              aria-label={`Search ${name}`}
              placeholder={search.placeholder}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              leadingIcon={<Search size={14} strokeWidth={1.5} />}
            />
          </div>
        )}
        {filter && (
          <div>
            <p className={heading}>{filter.label}</p>
            {options.map((o) => (
              <button key={o.value} type="button" className={row} onClick={() => { onFilter(o.value); setOpen(false) }}>
                {o.label}
                {o.value === filterValue && tick}
              </button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
