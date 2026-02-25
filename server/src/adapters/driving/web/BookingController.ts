import type { Request, Response } from "express";
import type { IBookingUseCase } from "../../../core/application/ports/in/IBookingUseCase.js";

export class BookingController {
  private service: IBookingUseCase;

  constructor(service: IBookingUseCase) {
    this.service = service;
  }

  public createBooking = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        guestName,
        guestEmail,
        guestPhone,
        roomNumber,
        checkInDate,
        checkOutDate,
        numberOfGuests,
      } = req.body;

      if (
        !guestName ||
        !guestEmail ||
        !guestPhone ||
        !roomNumber ||
        !checkInDate ||
        !checkOutDate
      ) {
        res.status(400).json({
          error:
            "Thieu thong tin (guestName, guestEmail, guestPhone, roomNumber, checkInDate, checkOutDate)",
        });
        return;
      }

      const result = await this.service.createBooking(
        guestName,
        guestEmail,
        guestPhone,
        roomNumber,
        new Date(checkInDate),
        new Date(checkOutDate),
        numberOfGuests || 1,
      );

      res.status(201).json({
        message: "Dat phong thanh cong!",
        data: {
          id: result.id,
          guestName: result.guestName,
          guestEmail: result.guestEmail,
          roomNumber: result.roomNumber,
          checkInDate: result.checkInDate,
          checkOutDate: result.checkOutDate,
          numberOfGuests: result.numberOfGuests,
          totalPrice: result.totalPrice,
          status: result.status,
        },
      });
    } catch (error: any) {
      console.error("Loi dat phong:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public confirmBooking = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await this.service.confirmBooking(id);

      res.status(200).json({
        message: "Xac nhan booking thanh cong!",
        data: {
          id: result.id,
          guestName: result.guestName,
          roomNumber: result.roomNumber,
          status: result.status,
        },
      });
    } catch (error: any) {
      console.error("Loi xac nhan booking:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public checkIn = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await this.service.checkInBooking(id);

      res.status(200).json({
        message: "Check-in thanh cong!",
        data: {
          id: result.id,
          guestName: result.guestName,
          roomNumber: result.roomNumber,
          status: result.status,
        },
      });
    } catch (error: any) {
      console.error("Loi check-in:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public checkOut = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await this.service.checkOutBooking(id);

      res.status(200).json({
        message: "Check-out thanh cong!",
        data: {
          id: result.id,
          guestName: result.guestName,
          roomNumber: result.roomNumber,
          status: result.status,
          totalPrice: result.totalPrice,
        },
      });
    } catch (error: any) {
      console.error("Loi check-out:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public cancelBooking = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await this.service.cancelBooking(id);

      res.status(200).json({
        message: "Huy booking thanh cong!",
        data: {
          id: result.id,
          guestName: result.guestName,
          roomNumber: result.roomNumber,
          status: result.status,
        },
      });
    } catch (error: any) {
      console.error("Loi huy booking:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public getAllBookings = async (
    _req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const bookings = await this.service.getAllBookings();

      res.status(200).json({
        message: "Lay danh sach booking thanh cong!",
        data: bookings.map((b) => ({
          id: b.id,
          guestName: b.guestName,
          guestEmail: b.guestEmail,
          roomNumber: b.roomNumber,
          checkInDate: b.checkInDate,
          checkOutDate: b.checkOutDate,
          numberOfGuests: b.numberOfGuests,
          totalPrice: b.totalPrice,
          status: b.status,
          createdAt: b.createdAt,
        })),
      });
    } catch (error: any) {
      console.error("Loi lay danh sach booking:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };
}
