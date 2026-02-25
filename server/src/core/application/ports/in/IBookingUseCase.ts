import type { Booking } from "../../../domain/Booking.js";

export interface IBookingUseCase {
  createBooking(
    guestName: string,
    guestEmail: string,
    guestPhone: string,
    roomNumber: string,
    checkInDate: Date,
    checkOutDate: Date,
    numberOfGuests: number,
  ): Promise<Booking>;

  cancelBooking(bookingId: string): Promise<Booking>;

  confirmBooking(bookingId: string): Promise<Booking>;

  checkInBooking(bookingId: string): Promise<Booking>;

  checkOutBooking(bookingId: string): Promise<Booking>;

  getAllBookings(): Promise<Booking[]>;

  getBookingById(bookingId: string): Promise<Booking | null>;
}
