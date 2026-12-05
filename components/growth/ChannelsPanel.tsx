"use client";

import { CHANNELS } from "./growth-data";
import { ChannelLogo } from "./ChannelLogo";
import { useGrowth } from "./growth-store";

/* Social Channels: the registered name and number, and the account ID for each
   channel. Display only, sample details. */
export function ChannelsPanel() {
  const { profile, channels } = useGrowth();

  return (
    <div className="space-y-5">
      <section aria-labelledby="growth-registration" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)] p-5">
        <h2 id="growth-registration" className="text-base font-semibold text-[var(--text-primary)]">Registration details</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[var(--text-tertiary)]">Registered name</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">{profile.registeredName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-tertiary)]">SEBI registration number</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">{profile.registrationNumber}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="growth-accounts" className="rounded-[var(--radius-xl)] border border-[var(--border-tertiary)] bg-[var(--bg-primary)]">
        <div className="border-b border-[var(--border-tertiary)] px-5 py-4">
          <h2 id="growth-accounts" className="text-base font-semibold text-[var(--text-primary)]">Social accounts</h2>
        </div>
        <ul>
          {CHANNELS.map((c) => (
            <li key={c.id} className="flex items-center gap-3 border-b border-[var(--border-tertiary)] px-5 py-4 last:border-b-0">
              <ChannelLogo id={c.id} size={36} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{c.name} · {c.account}</p>
                <p className="truncate text-sm text-[var(--text-secondary)]">{channels[c.id]}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
