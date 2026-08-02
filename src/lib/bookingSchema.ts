// src/lib/bookingSchema.ts
import { z } from "zod";

export const bookingSchema = z
  .object({
    type: z.enum(["ROOM", "TABLE"]),
    roomId: z.string().optional(),
    tableId: z.string().optional(),
    bookerName: z.string().min(2, "Вкажіть ім'я (мінімум 2 символи)"),
    bookerEmail: z.string().email("Некоректний email"),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "Час завершення має бути пізніше за час початку",
    path: ["endTime"],
  })
  .refine((data) => (data.type === "ROOM" ? !!data.roomId : true), {
    message: "Для бронювання кімнати потрібен roomId",
    path: ["roomId"],
  })
  .refine((data) => (data.type === "TABLE" ? !!data.tableId : true), {
    message: "Для бронювання столика потрібен tableId",
    path: ["tableId"],
  });

export type BookingFormData = z.infer<typeof bookingSchema>;