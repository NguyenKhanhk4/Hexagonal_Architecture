import { Booking, BookingStatus } from "../../../../core/domain/Booking.js";
import type { IBookingDoc } from "../schemas/BookingSchemas.js";

export class BookingMapper {
  static toDomain(doc: IBookingDoc): Booking {
    return new Booking({
      id: doc._id.toString(),
      guestName: doc.guestName,
      guestEmail: doc.guestEmail,
      guestPhone: doc.guestPhone,
      roomNumber: doc.roomNumber,
      checkInDate: doc.checkInDate,
      checkOutDate: doc.checkOutDate,
      numberOfGuests: doc.numberOfGuests,
      totalPrice: doc.totalPrice,
      status: doc.status as BookingStatus,
      createdAt: doc.createdAt,
    });
  }

  static toPersistence(entity: Booking): any {
    return {
      guestName: entity.guestName,
      guestEmail: entity.guestEmail,
      guestPhone: entity.guestPhone,
      roomNumber: entity.roomNumber,
      checkInDate: entity.checkInDate,
      checkOutDate: entity.checkOutDate,
      numberOfGuests: entity.numberOfGuests,
      totalPrice: entity.totalPrice,
      status: entity.status,
      createdAt: entity.createdAt,
    };
  }
}
