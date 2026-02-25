import mongoose, { Schema, Document } from "mongoose";

export interface IBookingDoc extends Document {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalPrice?: number;
  status: string;
  createdAt: Date;
}

const BookingSchema = new Schema({
  guestName: { type: String, required: true },
  guestEmail: { type: String, required: true, index: true },
  guestPhone: { type: String, required: true },
  roomNumber: { type: String, required: true, index: true },
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  numberOfGuests: { type: Number, default: 1 },
  totalPrice: { type: Number },
  status: { type: String, required: true, default: "PENDING" },
  createdAt: { type: Date, default: Date.now },
});

export const BookingModel = mongoose.model<IBookingDoc>(
  "Booking",
  BookingSchema,
);
