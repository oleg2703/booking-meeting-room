// src/lib/getBookings.ts
import { prisma } from "../lib/prisma";

export async function getBookingsForRange(start: Date, end: Date) {
  return prisma.booking.findMany({
    where: {
      status: "ACTIVE",
      startTime: { lt: end },
      endTime: { gt: start },
    },
    include: {
      room: { select: { id: true, name: true } },
      table: { select: { id: true, name: true, roomId: true } },
    },
    orderBy: { startTime: "asc" },
  });
}

export async function getRoomsWithTables() {
  return prisma.room.findMany({
    include: { tables: true },
    orderBy: { name: "asc" },
  });
}