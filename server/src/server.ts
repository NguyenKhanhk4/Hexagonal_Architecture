import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import { MongoBookingRepository } from "./adapters/driven/persistence/MongoBookingRepository.js";
import { MongoRoomRepository } from "./adapters/driven/persistence/MongoRoomRepository.js";

import { BookingService } from "./core/application/services/BookingService.js";
import { RoomService } from "./core/application/services/RoomService.js";

import { BookingController } from "./adapters/driving/web/BookingController.js";
import { RoomController } from "./adapters/driving/web/RoomController.js";

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

async function bootstrap() {
  try {
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      console.error("Loi cau hinh: khong tim thay bien 'MONGO_URI'");
      console.error("Vui long tao .env va them MONGO_URI");
      process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    console.log("Da ket noi MongoDB thanh cong");

    const bookingRepo = new MongoBookingRepository();
    const roomRepo = new MongoRoomRepository();

    const bookingService = new BookingService(bookingRepo, roomRepo);
    const roomService = new RoomService(roomRepo);

    const bookingController = new BookingController(bookingService);
    const roomController = new RoomController(roomService);

    app.post("/api/rooms", roomController.addRoom);
    app.get("/api/rooms", roomController.getAllRooms);
    app.get("/api/rooms/available", roomController.getAvailableRooms);
    app.get("/api/rooms/:roomNumber", roomController.getRoomByNumber);

    app.post("/api/bookings", bookingController.createBooking);
    app.get("/api/bookings", bookingController.getAllBookings);
    app.patch("/api/bookings/:id/confirm", bookingController.confirmBooking);
    app.patch("/api/bookings/:id/checkin", bookingController.checkIn);
    app.patch("/api/bookings/:id/checkout", bookingController.checkOut);
    app.patch("/api/bookings/:id/cancel", bookingController.cancelBooking);

    app.listen(PORT, () => {
      console.log(
        `--------------------------------------------------------------------------`,
      );
      console.log(
        `  Hotel Booking Server dang chay tai: http://localhost:${PORT}`,
      );
      console.log(`  API Rooms:    http://localhost:${PORT}/api/rooms`);
      console.log(`  API Bookings: http://localhost:${PORT}/api/bookings`);
      console.log(
        `--------------------------------------------------------------------------`,
      );
    });
  } catch (error) {
    console.error("Khong the khoi dong server:", error);
    process.exit(1);
  }
}
bootstrap();
