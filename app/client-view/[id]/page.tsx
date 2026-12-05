"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ClientScreenView } from "@/components/meeting-desk/ClientSlide";
import { type ClientViewMessage, clientViewChannel } from "@/components/meeting-desk/decisions";

/* ============================================================
   Client view — /client-view/[id]
   The only window the advisor shares in a video call. No app
   shell, no navigation, no client list. It shows what the
   advisor's console sends it: one plan or piece of content at a time.
   ============================================================ */

export default function ClientViewPage() {
  const { id } = useParams<{ id: string }>();
  const [message, setMessage] = useState<ClientViewMessage | null>(null);

  useEffect(() => {
    document.title = "Fincaree · Client view";
    const channel = new BroadcastChannel(clientViewChannel(id));
    channel.onmessage = (e: MessageEvent<ClientViewMessage>) => {
      if (e.data.type !== "ready") setMessage(e.data);
    };
    // Ask the console for the plan it is showing now.
    channel.postMessage({ type: "ready" } satisfies ClientViewMessage);
    return () => channel.close();
  }, [id]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-10">
      <div className="w-full max-w-3xl">
        {message?.type === "show" && message.screen ? (
          <ClientScreenView screen={message.screen} />
        ) : (
          <p className="text-center text-base text-[var(--text-secondary)]">
            {message?.type === "ended" ? "The meeting has ended." : "Your advisor will share something shortly."}
          </p>
        )}
      </div>
    </main>
  );
}
