// src/components/BookingForm.tsx
"use client";

import { useActionState, useEffect } from "react";
import { createBooking, type CreateBookingResult } from "../actions/createBooking";

const initialState: CreateBookingResult | null = null;

// хелпер для datetime-local інпуту: потрібен формат "YYYY-MM-DDTHH:mm"
function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function BookingForm({
  roomId,
  tableId,
  type,
  defaultStart,
  defaultEnd,
  onSuccess,
}: {
  roomId?: string;
  tableId?: string;
  type: "ROOM" | "TABLE";
  defaultStart?: Date;
  defaultEnd?: Date;
  onSuccess?: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    async (_prevState: CreateBookingResult | null, formData: FormData) =>
      createBooking(formData),
    initialState
  );

  useEffect(() => {
    if (state?.success) {
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="type" value={type} />
      {roomId && <input type="hidden" name="roomId" value={roomId} />}
      {tableId && <input type="hidden" name="tableId" value={tableId} />}

      <input name="bookerName" placeholder="Ваше ім'я" required />
      <input name="bookerEmail" type="email" placeholder="Email" required />
      <input
        name="startTime"
        type="datetime-local"
        defaultValue={defaultStart ? toLocalInputValue(defaultStart) : undefined}
        required
      />
      <input
        name="endTime"
        type="datetime-local"
        defaultValue={defaultEnd ? toLocalInputValue(defaultEnd) : undefined}
        required
      />

      <button type="submit" disabled={isPending}>
        {isPending ? "Бронюємо..." : "Забронювати"}
      </button>

      {state && !state.success && <p style={{ color: "red" }}>{state.error}</p>}
      {state?.success && <p style={{ color: "green" }}>Бронювання створено!</p>}
    </form>
  );
}