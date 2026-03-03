import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { BookingService } from "./BookingService.js";
import { Booking, BookingStatus } from "../../domain/Booking.js";
import { Room, RoomType, RoomStatus } from "../../domain/Room.js";

import type { BookingProps } from "../../domain/Booking.js";
import type { RoomProps } from "../../domain/Room.js";
import type { IBookingRepository } from "../ports/out/IBookingRepository.js"; 
import type { IRoomRepository } from "../ports/out/IRoomRepository.js";

describe("BookingService Application Service", () => {
  let bookingService: BookingService;

  let mockBookingRepo: jest.Mocked<
    IBookingRepository & { findActiveByRoomNumber: jest.MockedFunction<any> }
  >;

  let mockRoomRepo: jest.Mocked<IRoomRepository>;

  const validCheckIn = new Date("2026-03-01T14:00:00Z");
  const validCheckOut = new Date("2026-03-05T12:00:00Z");

  beforeEach(() => {
    mockBookingRepo = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      getAll: jest.fn(),
      findActiveByRoomNumber: jest.fn(),
    } as any;

    mockRoomRepo = {
      findByRoomNumber: jest.fn(),
      save: jest.fn(),
      findAvailableRooms: jest.fn(),
      getAll: jest.fn(),
    } as any;

    bookingService = new BookingService(mockBookingRepo, mockRoomRepo);
  });

  describe("1. Tao moi Booking ", () => {
    it("1.1 Nen dat phong thanh cong, tinh tong tien va luu DB neu phong trong", async () => {
      const fakeRoom = new Room({
        roomNumber: "101",
        type: RoomType.SINGLE,
        pricePerNight: 500000,
        status: RoomStatus.AVAILABLE,
      } as RoomProps);

      mockRoomRepo.findByRoomNumber.mockResolvedValue(fakeRoom);
      mockBookingRepo.findActiveByRoomNumber.mockResolvedValue(null);
      const result = await bookingService.createBooking(
        "Nguyen Van A",
        "a@gmail.com",
        "0123456789",
        "101",
        validCheckIn,
        validCheckOut,
        2,
      );

      expect(mockRoomRepo.findByRoomNumber).toHaveBeenCalledWith("101");
      expect(mockBookingRepo.findActiveByRoomNumber).toHaveBeenCalledWith(
        "101",
      );
      expect(mockBookingRepo.save).toHaveBeenCalledTimes(1);
      expect(result.status).toBe(BookingStatus.PENDING);
      expect(result.totalPrice).toBe(2000000);
    });

    it("1.2 Nen bao loi neu ma phong khong ton tai ", async () => {
      mockRoomRepo.findByRoomNumber.mockResolvedValue(null);

      await expect(
        bookingService.createBooking(
          "B",
          "b@gmail.com",
          "123",
          "999",
          validCheckIn,
          validCheckOut,
          1,
        ),
      ).rejects.toThrow("Phong 999 khong ton tai");

      expect(mockBookingRepo.save).not.toHaveBeenCalled();
    });

    it("1.3 Nen bao loi neu phong ton tai nhung KHONG CO SAN", async () => {
      const fakeOccupiedRoom = new Room({
        roomNumber: "102",
        type: RoomType.DOUBLE,
        pricePerNight: 800000,
        status: RoomStatus.OCCUPIED,
      } as RoomProps);
      mockRoomRepo.findByRoomNumber.mockResolvedValue(fakeOccupiedRoom);

      await expect(
        bookingService.createBooking(
          "C",
          "c@gmail.com",
          "123",
          "102",
          validCheckIn,
          validCheckOut,
          1,
        ),
      ).rejects.toThrow("Phong 102 hien khong co san (trang thai: OCCUPIED)");
    });

    it("1.4 Nen bao loi neu phong trong nhung DA CO NGUOI DAT TRUOC ", async () => {
      const fakeRoom = new Room({
        roomNumber: "103",
        type: RoomType.SINGLE,
        pricePerNight: 500000,
        status: RoomStatus.AVAILABLE,
      } as RoomProps);
      mockRoomRepo.findByRoomNumber.mockResolvedValue(fakeRoom);

      mockBookingRepo.findActiveByRoomNumber.mockResolvedValue(
        new Booking({
          guestName: "Test",
          guestEmail: "test@test.com",
          guestPhone: "123",
          roomNumber: "103",
          checkInDate: validCheckIn,
          checkOutDate: validCheckOut,
          numberOfGuests: 1,
          status: BookingStatus.CONFIRMED,
          createdAt: new Date(),
        } as BookingProps),
      );

      await expect(
        bookingService.createBooking(
          "D",
          "d@gmail.com",
          "123",
          "103",
          validCheckIn,
          validCheckOut,
          1,
        ),
      ).rejects.toThrow("Phong 103 da co nguoi dat");
    });
  });

  describe("2. Chuyen doi trang thai", () => {
    let fakeBooking: Booking;
    let fakeRoom: Room;

    beforeEach(() => {
      fakeBooking = new Booking({
        id: "booking-123",
        guestName: "Test Guest",
        guestEmail: "test@test.com",
        guestPhone: "123456789",
        roomNumber: "101",
        checkInDate: validCheckIn,
        checkOutDate: validCheckOut,
        numberOfGuests: 1,
        status: BookingStatus.PENDING,
        createdAt: new Date(),
      } as BookingProps);

      fakeRoom = new Room({
        roomNumber: "101",
        type: RoomType.SINGLE,
        pricePerNight: 500000,
        status: RoomStatus.AVAILABLE,
      } as RoomProps);

      mockBookingRepo.findById.mockResolvedValue(fakeBooking);
      mockRoomRepo.findByRoomNumber.mockResolvedValue(fakeRoom);
    });
    it("2.1 Nen bao loi neu khong tim thay Booking ID o bat ky ham nao", async () => {
      mockBookingRepo.findById.mockResolvedValue(null);
      await expect(bookingService.confirmBooking("ghost-id")).rejects.toThrow(
        "Khong tim thay booking: ghost-id",
      );
      await expect(bookingService.checkInBooking("ghost-id")).rejects.toThrow(
        "Khong tim thay booking: ghost-id",
      );
      await expect(bookingService.checkOutBooking("ghost-id")).rejects.toThrow(
        "Khong tim thay booking: ghost-id",
      );
      await expect(bookingService.cancelBooking("ghost-id")).rejects.toThrow(
        "Khong tim thay booking: ghost-id",
      );
    });
    it("2.2 Nen Confirm booking thanh cong", async () => {
      await bookingService.confirmBooking("booking-123");
      expect(fakeBooking.status).toBe(BookingStatus.CONFIRMED);
      expect(mockBookingRepo.save).toHaveBeenCalledWith(fakeBooking);
    });

    it("2.3 Nen Check-in thanh cong: Doi booking -> CHECKED_IN va doi room -> OCCUPIED", async () => {
      fakeBooking.confirm();
      await bookingService.checkInBooking("booking-123");

      expect(fakeBooking.status).toBe(BookingStatus.CHECKED_IN);
      expect(fakeRoom.status).toBe(RoomStatus.OCCUPIED);
      expect(mockRoomRepo.save).toHaveBeenCalledWith(fakeRoom);
      expect(mockBookingRepo.save).toHaveBeenCalledWith(fakeBooking);
    });

    it("2.4 Check-in: Van luu booking neu khong tim thay room ", async () => {
      fakeBooking.confirm();
      mockRoomRepo.findByRoomNumber.mockResolvedValue(null);

      await bookingService.checkInBooking("booking-123");
      expect(mockRoomRepo.save).not.toHaveBeenCalled();
      expect(mockBookingRepo.save).toHaveBeenCalled();
    });
    it("2.5 Nen Check-out thanh cong: Doi booking -> CHECKED_OUT va doi room -> AVAILABLE", async () => {
      fakeBooking.confirm();
      fakeBooking.checkIn();
      fakeRoom.markAsOccupied();

      await bookingService.checkOutBooking("booking-123");

      expect(fakeBooking.status).toBe(BookingStatus.CHECKED_OUT);
      expect(fakeRoom.status).toBe(RoomStatus.AVAILABLE);
      expect(mockRoomRepo.save).toHaveBeenCalledWith(fakeRoom);
    });

    it("2.6 Check-out: Van luu booking neu khong tim thay room ", async () => {
      fakeBooking.confirm();
      fakeBooking.checkIn();
      mockRoomRepo.findByRoomNumber.mockResolvedValue(null);

      await bookingService.checkOutBooking("booking-123");
      expect(mockRoomRepo.save).not.toHaveBeenCalled();
    });

    it("2.7 Nen Cancel thanh cong: Tra lai phong neu phong DANG DUOC GIU ", async () => {
      fakeRoom.markAsOccupied();

      await bookingService.cancelBooking("booking-123");

      expect(fakeBooking.status).toBe(BookingStatus.CANCELLED);
      expect(fakeRoom.status).toBe(RoomStatus.AVAILABLE);
      expect(mockRoomRepo.save).toHaveBeenCalledWith(fakeRoom);
    });

    it("2.8 Nen Cancel thanh cong: CHI huy booking, KHONG update room neu room da san AVAILABLE", async () => {
      await bookingService.cancelBooking("booking-123");

      expect(fakeBooking.status).toBe(BookingStatus.CANCELLED);
      expect(mockRoomRepo.save).not.toHaveBeenCalled();
    });
  });

  describe("3. Truy van Booking )", () => {
    it("3.1 Nen goi ham getAll tu Repository", async () => {
      mockBookingRepo.getAll.mockResolvedValue([]);
      await bookingService.getAllBookings();
      expect(mockBookingRepo.getAll).toHaveBeenCalledTimes(1);
    });

    it("3.2 Nen goi ham getById tu Repository", async () => {
      mockBookingRepo.findById.mockResolvedValue(null);
      await bookingService.getBookingById("123");
      expect(mockBookingRepo.findById).toHaveBeenCalledWith("123");
    });
  });
});
