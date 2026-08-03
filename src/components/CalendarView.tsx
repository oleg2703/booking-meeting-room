// src/components/CalendarView.tsx
"use client";

import { useState, useMemo } from "react";
import { Calendar, dateFnsLocalizer, type View } from "react-big-calendar";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { startOfWeek } from "date-fns/startOfWeek";
import { getDay } from "date-fns/getDay";
import { uk } from "date-fns/locale/uk";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import { BookingForm } from "./BookingForm";
import { BookingEvent } from "./BookingEvent";

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: uk }),
  getDay,
  locales: { uk },
});

type Booking = {
  id: string;
  type: "ROOM" | "TABLE";
  bookerName: string;
  startTime: Date;
  endTime: Date;
  room: { id: string; name: string } | null;
  table: { id: string; name: string; roomId: string } | null;
};

type Room = {
  id: string;
  name: string;
  tables: { id: string; name: string }[];
};

export function CalendarView({
  bookings,
  rooms,
}: {
  bookings: Booking[];
  rooms: Room[];
}) {
  const [selectedSlot, setSelectedSlot] = useState<{ start: Date; end: Date } | null>(
    null
  );
  const [view, setView] = useState<View>("week");

  const events = useMemo(
    () =>
      bookings.map((b) => ({
        id: b.id,
        title:
          b.type === "ROOM"
            ? `Вся кімната — ${b.room?.name} (${b.bookerName})`
            : `${b.table?.name} — ${b.bookerName}`,
        start: new Date(b.startTime),
        end: new Date(b.endTime),
        resource: b,
      })),
    [bookings]
  );

  return (
    <div>
      {/* Легенда */}
      <div className="mb-4 flex gap-6 font-mono text-xs text-ink-soft">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-room" />
          Вся кімната
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-table" />
          Окремий столик
        </div>
      </div>

      <div style={{ height: 600 }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={view}
          onView={setView}
          selectable
          onSelectSlot={(slotInfo) =>
            setSelectedSlot({ start: slotInfo.start, end: slotInfo.end })
          }
          components={{ event: BookingEvent }}
          eventPropGetter={() => ({ style: { background: "transparent" } })}
        />
      </div>

      {selectedSlot && (
        <div className="mt-4 rounded-lg border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold tracking-tight">
              Нове бронювання
            </h2>
            <span className="font-mono text-xs text-ink-soft">
              {selectedSlot.start.toLocaleString("uk-UA")}
            </span>
          </div>
          <BookingPicker
            rooms={rooms}
            start={selectedSlot.start}
            end={selectedSlot.end}
            onClose={() => setSelectedSlot(null)}
          />
        </div>
      )}
    </div>
  );
}

function BookingPicker({
  rooms,
  start,
  end,
  onClose,
}: {
  rooms: Room[];
  start: Date;
  end: Date;
  onClose: () => void;
}) {
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "");
  const [mode, setMode] = useState<"ROOM" | "TABLE">("ROOM");
  const [tableId, setTableId] = useState("");

  const currentRoom = rooms.find((r) => r.id === roomId);

  return (
    <div className="flex flex-col gap-3">
      <select
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
        className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
      >
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>

      <div className="flex gap-4 font-mono text-xs">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "ROOM"}
            onChange={() => setMode("ROOM")}
            className="accent-room"
          />
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-room" />
            Вся кімната
          </span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={mode === "TABLE"}
            onChange={() => setMode("TABLE")}
            className="accent-table"
          />
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-table" />
            Окремий столик
          </span>
        </label>
      </div>

      {mode === "TABLE" && (
        <select
          value={tableId}
          onChange={(e) => setTableId(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
        >
          <option value="">Оберіть столик</option>
          {currentRoom?.tables.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      )}

      <BookingForm
        type={mode}
        roomId={mode === "ROOM" ? roomId : undefined}
        tableId={mode === "TABLE" ? tableId : undefined}
        defaultStart={start}
        defaultEnd={end}
        onSuccess={onClose}
      />
    </div>
  );
}