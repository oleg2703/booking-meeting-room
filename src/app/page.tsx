// src/app/page.tsx
import { getBookingsForRange, getRoomsWithTables } from "../lib/getBookings";
import { CalendarView } from "../components/CalendarView";

export default async function HomePage() {
  const now = new Date();
  const rangeStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  const rangeEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21);

  const [bookings, rooms] = await Promise.all([
    getBookingsForRange(rangeStart, rangeEnd),
    getRoomsWithTables(),
  ]);

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Бронювання переговорної</h1>
      <CalendarView bookings={bookings} rooms={rooms} />
    </main>
  );
}