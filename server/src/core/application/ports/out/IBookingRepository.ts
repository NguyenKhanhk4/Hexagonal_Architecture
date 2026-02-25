import type { Booking } from "../../../domain/Booking.js";

export interface IBookingRepository {
  save(booking: Booking): Promise<void>;

  findById(bookingId: string): Promise<Booking | null>;

  findByGuestEmail(guestEmail: string): Promise<Booking[]>;

  findActiveByRoomNumber(roomNumber: string): Promise<Booking | null>;

  getAll(): Promise<Booking[]>;
}
