"use client";

/* ============================================================
   DailyQuote — a daily mindset shift on the News & Community
   page, for people moving into RIA practice from mutual fund distribution
   or a CFO role. Changes each calendar day (the reader's date).

   Two voices, kept apart on screen:
     quote            the expert's own words, with their name
     shift, tryToday  written for Fincaree. Never attribute these
                      to the expert.

   A real person's name is on every quote, so only add one after
   checking its wording against a source, and record the source:
     Kinder (1, 2)  financialplanningtoday.co.uk, his column,
                    5 May 2016
     Kinder (3)     moneymarketing.co.uk interview, 18 Feb 2025
                    (opening "But" replaced by an ellipsis)
     Bogle          investmentnews.com, 18 Oct 2010
     Munger         jamesclear.com transcript of the 2007 USC
                    Law speech
   Confirm the right to use them before release.
   ============================================================ */

import { useSyncExternalStore } from "react";
import { Quote } from "lucide-react";
import { Badge } from "@/components/fincaree/badge";

interface MindsetQuote {
  shift: string;
  text: string;
  author: string;
  source: string;
  tryToday: string;
}

const QUOTES: MindsetQuote[] = [
  {
    shift: "From products to the client",
    text: "Our Certified Financial Planning designation requires that we place the clients’ interests first, not our products or services.",
    author: "George Kinder",
    source: "Financial Planning Today, 2016",
    tryToday: "Before your next recommendation, write down why it serves this client.",
  },
  {
    shift: "From selling to advising",
    text: "Financial advice has to do with delivering freedom into client lives rather than organizing financial structures and selling products.",
    author: "George Kinder",
    source: "Financial Planning Today, 2016",
    tryToday: "Open one meeting with the client’s life goals, before any product.",
  },
  {
    shift: "From presenting to listening",
    text: "…it starts with great listening and identifying what would be an incredible life for them.",
    author: "George Kinder",
    source: "Money Marketing interview, 2025",
    tryToday: "In your next meeting, ask one open question and let the client finish.",
  },
  {
    shift: "From two interests to one",
    text: "As the good book says, no man can have two masters.",
    author: "John Bogle",
    source: "InvestmentNews, 2010",
    tryToday: "List anything that could pull your advice away from the client’s interest.",
  },
  {
    shift: "From closing sales to earning trust",
    text: "The safest way to try and get what you want is to try and deserve what you want.",
    author: "Charlie Munger",
    source: "USC Law commencement, 2007",
    tryToday: "Keep one promise to a client earlier than you said you would.",
  },
];

/** Whole days since 1970 for the reader's local date, so the quote turns over at their midnight. */
function localDayNumber(): number {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
}

/* Checked every minute, so a page left open overnight moves on too. */
const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};

export function DailyQuote() {
  /* The server doesn't know the reader's date, so it renders nothing. */
  const day = useSyncExternalStore(subscribe, localDayNumber, () => null);
  if (day === null) return null;
  const quote = QUOTES[day % QUOTES.length];

  return (
    <aside aria-label="Today's mindset shift for RIA practice" className="flex flex-col gap-2 rounded-[var(--radius-xl)] border border-[var(--border-brand-secondary)] bg-[linear-gradient(135deg,var(--bg-brand-subtle),var(--bg-primary)_75%)] px-5 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--text-tertiary)]">Today’s mindset shift</span>
        <Badge size="sm" color="brand">{quote.shift}</Badge>
      </div>
      <figure className="flex items-start gap-2">
        <Quote size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--icon-brand-primary)]" />
        <div className="min-w-0">
          <blockquote className="text-base font-medium leading-snug text-[var(--text-primary)]">“{quote.text}”</blockquote>
          <figcaption className="mt-0.5 text-xs text-[var(--text-tertiary)]">
            <span className="font-semibold text-[var(--text-brand-primary)]">{quote.author}</span> · {quote.source}
          </figcaption>
        </div>
      </figure>
      <p className="border-t border-[var(--border-brand-secondary)] pt-2 text-sm text-[var(--text-secondary)]">
        <span className="font-semibold text-[var(--text-primary)]">Try today:</span> {quote.tryToday}
      </p>
    </aside>
  );
}
