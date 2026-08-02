
import { prisma } from "./prisma";

type BookingInput = {
  type: "ROOM" | "TABLE";
  roomId?: string;
  tableId?: string;
  startTime: Date;
  endTime: Date;
};

export class BookingConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BookingConflictError";
  }
}

export async function assertNoConflict(input: BookingInput) {
  const { type, roomId, tableId, startTime, endTime } = input;

  if (startTime >= endTime) {
    throw new BookingConflictError("Час початку має бути раніше за час завершення");
  }

  let targetRoomId = roomId;

  if (type === "TABLE") {
    if (!tableId) throw new BookingConflictError("Не вказано столик");
    const table = await prisma.table.findUnique({
      where: { id: tableId },
      select: { roomId: true },
    });
    if (!table) throw new BookingConflictError("Столик не знайдено");
    targetRoomId = table.roomId;
  }

  if (!targetRoomId) {
    throw new BookingConflictError("Не вказано кімнату");
  }


  const overlapping = (start: Date, end: Date) => ({
    startTime: { lt: end },
    endTime: { gt: start },
  });

  // 1. перевірка на конфлікт з бронюванням усієї кімнати
  const roomConflict = await prisma.booking.findFirst({
    where: {
      status: "ACTIVE",
      type: "ROOM",
      roomId: targetRoomId,
      ...overlapping(startTime, endTime),
    },
  });

  if (roomConflict) {
    throw new BookingConflictError(
      "Кімната вже заброньована повністю на цей час"
    );
  }

  // 2. якщо бронюють саму кімнату — перевірити, чи не зайняті окремі столики
  if (type === "ROOM") {
    const tableConflict = await prisma.booking.findFirst({
      where: {
        status: "ACTIVE",
        type: "TABLE",
        table: { roomId: targetRoomId },
        ...overlapping(startTime, endTime),
      },
    });

    if (tableConflict) {
      throw new BookingConflictError(
        "Не можна забронювати всю кімнату — окремий столик вже заброньований на цей час"
      );
    }
  }

  // 3. якщо бронюють конкретний столик — перевірити, чи не зайнятий саме він
  if (type === "TABLE") {
    const sameTableConflict = await prisma.booking.findFirst({
      where: {
        status: "ACTIVE",
        type: "TABLE",
        tableId,
        ...overlapping(startTime, endTime),
      },
    });

    if (sameTableConflict) {
      throw new BookingConflictError("Цей столик вже заброньований на цей час");
    }
  }
}