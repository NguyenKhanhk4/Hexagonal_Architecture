import type { IBookingRepository } from "../../../core/application/ports/out/IBookingRepository.js";
import type { Booking } from "../../../core/domain/Booking.js";
import { BookingModel } from "./schemas/BookingSchemas.js";
import { BookingMapper } from "./mappers/BookingMapper.js";

export class MongoBookingRepository implements IBookingRepository {
  async findById(bookingId: string): Promise<Booking | null> {
    const doc = await BookingModel.findById(bookingId);
    if (!doc) {
      return null;
    }
    return BookingMapper.toDomain(doc);
  }

  async findByGuestEmail(guestEmail: string): Promise<Booking[]> {
    const docs = await BookingModel.find({ guestEmail }).sort({
      createdAt: -1,
    });
    return docs.map((doc) => BookingMapper.toDomain(doc));
  }

  async findActiveByRoomNumber(roomNumber: string): Promise<Booking | null> {
    const doc = await BookingModel.findOne({
      roomNumber,
      status: { $in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
    });
    if (!doc) {
      return null;
    }
    return BookingMapper.toDomain(doc);
  }

  async save(booking: Booking): Promise<void> {
    const rawData = BookingMapper.toPersistence(booking);

    if (booking.id) {
      await BookingModel.findByIdAndUpdate(booking.id, rawData, { new: true });
    } else {
      await BookingModel.create(rawData);
    }
  }

  async getAll(): Promise<Booking[]> {
    const docs = await BookingModel.find().sort({ createdAt: -1 });
    return docs.map((doc) => BookingMapper.toDomain(doc));
  }
}
