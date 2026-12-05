"use client";

import { useState } from "react";
import { Button } from "@/components/fincaree/button";
import { Input } from "@/components/fincaree/input";
import { Modal, ModalContent, ModalDescription, ModalTitle } from "@/components/ui/modal";

/* Picks the proposed date when sending an invite or rescheduling. Either way
   the meeting then waits in Invite Sent until the client confirms. */

interface ScheduleDialogProps {
  mode: "send-invite" | "reschedule" | null;
  clientName: string;
  /** Earliest selectable date, YYYY-MM-DD. */
  minDate: string;
  onCancel: () => void;
  onConfirm: (date: string) => void;
}

export function ScheduleDialog({ mode, clientName, minDate, onCancel, onConfirm }: ScheduleDialogProps) {
  const [date, setDate] = useState("");
  const valid = date !== "" && date >= minDate;
  const title = mode === "reschedule" ? "Reschedule meeting" : "Send invite";

  return (
    <Modal open={mode !== null} onOpenChange={(open) => { if (!open) onCancel(); }}>
      <ModalContent className="max-w-[420px]">
        <form
          className="p-5 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) onConfirm(date);
          }}
        >
          <div className="flex flex-col gap-1">
            <ModalTitle>{title}</ModalTitle>
            <ModalDescription>
              {clientName} moves to Invite Sent until they confirm the date.
            </ModalDescription>
          </div>
          <Input
            type="date"
            size="sm"
            label="Proposed date"
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={date !== "" && date < minDate ? "Choose today or a later date." : undefined}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={onCancel}>Back</Button>
            <Button type="submit" variant="primary" size="sm" disabled={!valid}>
              {mode === "reschedule" ? "Send new date" : "Send invite"}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
