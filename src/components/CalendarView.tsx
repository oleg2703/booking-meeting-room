// src/components/CalendarView.tsx
"use client";

import { useState, useMemo } from "react";
import { Calendar, dateFnsLocalizer, type View } from "react-big-calendar";
import {format} from "date-fns/format"
import {parse} from "date-fns/parse";
import {startOfWeek} from "date-fns/startOfWeek";
import {getDay} from "date-fns/getDay";
import {uk} from "date-fns/locale/uk";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { BookingForm } from "./BookingForm";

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
            ? `🏢 Вся кімната — ${b.room?.name} (${b.bookerName})`
            : `🪑 ${b.table?.name} — ${b.bookerName}`,
        start: new Date(b.startTime),
        end: new Date(b.endTime),
        resource: b,
      })),
    [bookings]
  );

  return (
    <div>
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
          eventPropGetter={(event) => ({
            style: {
              backgroundColor: event.resource.type === "ROOM" ? "#dc2626" : "#2563eb",
            },
          })}
        />
      </div>

      {selectedSlot && (
        <div className="mt-4 border rounded p-4">
          <h2 className="font-semibold mb-2">
            Нове бронювання: {selectedSlot.start.toLocaleString("uk-UA")}
          </h2>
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
    <div className="flex flex-col gap-2">
      <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>

      <label>
        <input
          type="radio"
          checked={mode === "ROOM"}
          onChange={() => setMode("ROOM")}
        />
        Вся кімната
      </label>
      <label>
        <input
          type="radio"
          checked={mode === "TABLE"}
          onChange={() => setMode("TABLE")}
        />
        Окремий столик
      </label>

      {mode === "TABLE" && (
        <select value={tableId} onChange={(e) => setTableId(e.target.value)}>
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