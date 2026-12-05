"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/fincaree/button";
import { Chip } from "@/components/fincaree/chip";
import { Input } from "@/components/fincaree/input";
import { SelectField, SelectItem } from "@/components/fincaree/select";
import { ArrowLeft, Eye, FileText, Lock, MonitorUp, Search } from "lucide-react";
import { TOPIC_LABEL, type ContentItem, type Topic } from "@/components/client-suggestions/content-data";
import {
  CONTENT_TYPE_LABEL,
  LIBRARY_TYPE_ORDER,
  type ContentTypeKey,
  holdReason,
  libraryTypeOf,
} from "@/components/client-suggestions/delivery-data";
import { useContentItems } from "@/components/client-suggestions/content-store";
import { BOARD_COLUMNS, columnOf } from "@/components/client-suggestions/ContentBoard";
import { getTypeVisual, itemMeta, typeLabel } from "@/components/client-suggestions/content-visual";
import { ContentPreviewBody } from "@/components/client-suggestions/ContentPreview";
import { type ClientContent } from "./decisions";

/* ============================================================
   Content panel — the Content library inside the meeting room.
   Same structure as Content Management: type, then search and
   topic, then the same four status groups.

   Two ways to open an item:
     View privately   opens here; the client sees nothing
     Share to client  puts it on the client view window
   Only content approved for subscribed clients can be shared,
   and a personalised simulation only with its own client.
   Everything can be viewed privately.
   ============================================================ */

/** Why this item can't go on this client's screen, or null if it can. */
export function shareBlock(item: ContentItem, clientId: string): string | null {
  if (item.category === "simulation" && item.model.kind === "personalized" && item.model.clientId !== clientId) {
    return "Personalised for another client";
  }
  return holdReason(item, "clients");
}

export function toClientContent(item: ContentItem): ClientContent {
  const format = item.category === "learning" ? item.format : null;
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    typeLabel: typeLabel(item),
    meta: itemMeta(item),
    media:
      format === "video" || format === "image-post"
        ? { kind: format === "video" ? "video" : "image", url: item.mediaUrl, posterUrl: item.posterUrl }
        : undefined,
  };
}

interface ContentPanelProps {
  clientId: string;
  /** The item on the client's screen now, if any. */
  sharedId: string | null;
  onShare: (item: ContentItem) => void;
  onStopSharing: () => void;
}

export function ContentPanel({ clientId, sharedId, onShare, onStopSharing }: ContentPanelProps) {
  const [library] = useContentItems();
  const [type, setType] = useState<ContentTypeKey>("video");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const matching = useMemo(
    () =>
      library.filter(
        (i) =>
          (topic === "all" || i.topic === topic) &&
          (!q || i.title.toLowerCase().includes(q) || i.tags.some((t) => t.toLowerCase().includes(q)) || TOPIC_LABEL[i.topic].toLowerCase().includes(q))
      ),
    [library, q, topic]
  );
  const items = matching.filter((i) => libraryTypeOf(i) === type);
  const open = library.find((i) => i.id === openId) ?? null;

  const shareButton = (item: ContentItem, label = "Share to client") =>
    item.id === sharedId ? (
      <Button variant="secondary" size="sm" onClick={onStopSharing}>Stop sharing</Button>
    ) : (
      <Button
        variant="secondary"
        size="sm"
        disabled={shareBlock(item, clientId) !== null}
        leadingIcon={<MonitorUp size={14} strokeWidth={1.75} />}
        onClick={() => onShare(item)}
        aria-label={`Share to client: ${item.title}`}
      >
        {label}
      </Button>
    );

  if (open) {
    const blocked = shareBlock(open, clientId);
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-tertiary)] px-4 py-2.5">
          <Button variant="link-grey" size="sm" className="text-xs" leadingIcon={<ArrowLeft size={13} strokeWidth={2} />} onClick={() => setOpenId(null)}>
            Back to library
          </Button>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
            <Lock size={12} strokeWidth={2} aria-hidden="true" />
            {open.id === sharedId ? "Also on client's screen" : "Private view"}
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <ContentPreviewBody item={open} />
        </div>
        <div className="flex shrink-0 flex-col gap-2 border-t border-[var(--border-tertiary)] px-4 py-3">
          {blocked && <p className="text-xs font-semibold text-[var(--text-status-warning)]">Can’t share: {blocked}</p>}
          {shareButton(open)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-col gap-3 border-b border-[var(--border-tertiary)] px-4 py-3">
        <div role="group" aria-label="Content type" className="flex flex-wrap gap-1.5">
          {LIBRARY_TYPE_ORDER.map((id) => (
            <Chip key={id} size="md" selected={type === id} onSelectChange={() => setType(id)}>
              {CONTENT_TYPE_LABEL[id]} · {matching.filter((i) => libraryTypeOf(i) === id).length}
            </Chip>
          ))}
        </div>
        <Input
          size="sm"
          aria-label="Search the content library"
          placeholder="Search title, tag or topic"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leadingIcon={<Search size={14} strokeWidth={1.75} />}
        />
        <SelectField
          size="sm"
          aria-label="Filter content by topic"
          className="w-full"
          items={{ all: "All topics", ...TOPIC_LABEL }}
          value={topic}
          onValueChange={(v: unknown) => setTopic((v as Topic | "all") ?? "all")}
        >
          <SelectItem value="all">All topics</SelectItem>
          {Object.entries(TOPIC_LABEL).map(([id, label]) => (
            <SelectItem key={id} value={id}>{label}</SelectItem>
          ))}
        </SelectField>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {items.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">No {CONTENT_TYPE_LABEL[type].toLowerCase()} content matches.</p>
        )}
        {BOARD_COLUMNS.map((column) => {
          const group = items.filter((i) => columnOf(i) === column.id);
          if (group.length === 0) return null;
          return (
            <section key={column.id} aria-label={`${column.label}, ${group.length}`}>
              <h3 className="sticky top-0 z-10 flex items-center gap-2 bg-[var(--bg-secondary)] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: column.accent }} />
                {column.label}
                <span className="ml-auto font-semibold text-[var(--text-tertiary)]">{group.length}</span>
              </h3>
              <ul>
                {group.map((item) => {
                  const visual = getTypeVisual(item);
                  const blocked = shareBlock(item, clientId);
                  const meta = [TOPIC_LABEL[item.topic], itemMeta(item)].filter(Boolean).join(" · ");
                  return (
                    <li key={item.id} className={cn("border-b border-[var(--border-tertiary)] px-4 py-3", item.id === sharedId && "bg-[var(--bg-brand-subtle)]")}>
                      <div className="flex gap-2.5">
                        <span aria-hidden="true" className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)]", visual.bgColor, visual.iconColor)}>
                          {visual.icon ?? <FileText size={14} />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{item.title}</p>
                          <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{meta}</p>
                          {item.id === sharedId && <p className="mt-0.5 text-xs font-semibold text-[var(--text-brand-primary)]">On the client&apos;s screen</p>}
                          {blocked && <p className="mt-0.5 text-xs font-semibold text-[var(--text-status-warning)]">{blocked}</p>}
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap justify-end gap-1.5">
                        <Button variant="tertiary" size="sm" leadingIcon={<Eye size={14} strokeWidth={1.75} />} onClick={() => setOpenId(item.id)} aria-label={`View privately: ${item.title}`}>
                          View privately
                        </Button>
                        {(!blocked || item.id === sharedId) && shareButton(item, "Share")}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
