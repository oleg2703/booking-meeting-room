// src/components/BookingEvent.tsx
type EventResource = {
  type: "ROOM" | "TABLE";
  bookerName: string;
};

export function BookingEvent({
  event,
}: {
  event: { start: Date; end: Date; resource: EventResource };
}) {
  const isRoom = event.resource.type === "ROOM";
  const time = (d: Date) =>
    d.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });

  return (
    <div
      className={`flex h-full overflow-hidden rounded ${
        isRoom ? "bg-room-soft" : "bg-table-soft"
      }`}
    >
      <div className={`w-1 shrink-0 ${isRoom ? "bg-room" : "bg-table"}`} />
      <div className="min-w-0 overflow-hidden px-1.5 py-0.5">
        <div
          className={`font-mono text-[0.68rem] font-medium ${
            isRoom ? "text-room" : "text-table"
          }`}
        >
          {time(event.start)}–{time(event.end)}
        </div>
        <div className="truncate text-xs font-medium text-ink">
          {isRoom ? "🔒 Вся кімната" : "🪑 Столик"} · {event.resource.bookerName}
        </div>
      </div>
    </div>
  );
}