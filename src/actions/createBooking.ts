// src/actions/createBooking.ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../lib/prisma";
import { assertNoConflict, BookingConflictError } from "../lib/bookingValidation";
import { bookingSchema } from "../lib/bookingSchema";

export type CreateBookingResult =
  | { success: true; bookingId: string }
  | { success: false; error: string };

export async function createBooking(
  formData: FormData
): Promise<CreateBookingResult> {
  // 1. дістаємо сирі дані з форми
  const raw = {
    type: formData.get("type"),
    roomId: formData.get("roomId") || undefined,
    tableId: formData.get("tableId") || undefined,
    bookerName: formData.get("bookerName"),
    bookerEmail: formData.get("bookerEmail"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
  };

  // 2. валідація Zod
  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const data = parsed.data;

  try {
    // 3. перевірка конфлікту (те, що ми написали раніше)
    await assertNoConflict(data);

    // 4. запис у БД
    const booking = await prisma.booking.create({
      data: {
        type: data.type,
        roomId: data.type === "ROOM" ? data.roomId : undefined,
        tableId: data.type === "TABLE" ? data.tableId : undefined,
        bookerName: data.bookerName,
        bookerEmail: data.bookerEmail,
        startTime: data.startTime,
        endTime: data.endTime,
      },
    });

    // 5. оновлюємо кеш сторінки з календарем, щоб нове бронювання одразу з'явилось
    revalidatePath("/");

    return { success: true, bookingId: booking.id };
  } catch (error) {
    if (error instanceof BookingConflictError) {
      return { success: false, error: error.message };
    }
    console.error("createBooking error:", error);
    return { success: false, error: "Сталася помилка. Спробуйте ще раз." };
  }
}