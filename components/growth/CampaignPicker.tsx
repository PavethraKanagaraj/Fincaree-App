"use client";

/* Pick the campaign a piece of content belongs to, or start a new one on
   the spot. Used when content is created and when it is scheduled, so a
   piece stays filed under its campaign on every channel and in every
   format (image, carousel, video). "None" is for content that belongs
   to no campaign. */

import { useState } from "react";
import { Button } from "@/components/fincaree/button";
import { Input } from "@/components/fincaree/input";
import { SelectField, SelectItem, SelectSeparator } from "@/components/fincaree/select";
import { NO_CAMPAIGN_ID, hasEnded } from "./campaigns-data";
import { createCampaign, useGrowth } from "./growth-store";

const NEW = "__new";

export function CampaignPicker({ value, onChange, label = "Campaign" }: { value: string; onChange: (id: string) => void; label?: string }) {
  const { campaigns } = useGrowth();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  /* A campaign whose dates have passed is closed to new content, unless it is the one already chosen. */
  const today = new Date().toLocaleDateString("en-CA");
  const open = campaigns.filter((c) => !hasEnded(c, today) || c.id === value);

  /* The field shows a value's label only if it is told what the labels are. */
  const labels: Record<string, string> = { [NO_CAMPAIGN_ID]: "None", [NEW]: "+ Create new campaign" };
  open.forEach((c) => { labels[c.id] = c.name; });

  function create() {
    if (!name.trim()) return;
    onChange(createCampaign(name));
    setName("");
    setCreating(false);
  }

  return (
    <div className="space-y-2">
      <SelectField
        size="sm"
        label={label}
        value={creating ? NEW : value}
        items={labels}
        onValueChange={(v: unknown) => {
          if (v === NEW) setCreating(true);
          else {
            setCreating(false);
            onChange(v as string);
          }
        }}
        hint="Keeps this content filed with the rest of its campaign, on every channel."
      >
        <SelectItem value={NO_CAMPAIGN_ID}>None</SelectItem>
        {open.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
        <SelectSeparator />
        <SelectItem value={NEW}>+ Create new campaign</SelectItem>
      </SelectField>
      {creating && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <Input size="sm" autoFocus label="New campaign name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); create(); } }} />
          </div>
          <Button variant="primary" size="sm" type="button" disabled={!name.trim()} onClick={create}>Create</Button>
          <Button variant="secondary" size="sm" type="button" onClick={() => { setCreating(false); setName(""); }}>Cancel</Button>
        </div>
      )}
    </div>
  );
}
