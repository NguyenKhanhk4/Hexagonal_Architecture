import { Booking, BookingStatus } from "../../domain/Booking.js";
import type { IBookingRepository } from "../ports/out/IBookingRepository.js";
import type { IRoomRepository } from "../ports/out/IRoomRepository.js";
import type { IBookingUseCase } from "../ports/in/IBookingUseCase.js";

export class BookingService implements IBookingUseCase {
  private bookingRepo: IBookingRepository;
  private roomRepo: IRoomRepository;

  constructor(bookingRepo: IBookingRepository, roomRepo: IRoomRepository) {
    this.bookingRepo = bookingRepo;
    this.roomRepo = roomRepo;
  }

  public async createBooking(
    guestName: string,
    guestEmail: string,
    guestPhone: string,
    roomNumber: string,
    checkInDate: Date,
    checkOutDate: Date,
    numberOfGuests: number,
  ): Promise<Booking> {
    console.log(
      `[BookingService] Dang xu ly dat phong ${roomNumber} cho khach: ${guestName}...`,
    );

    const room = await this.roomRepo.findByRoomNumber(roomNumber);
    if (!room) {
      throw new Error(`Phong ${roomNumber} khong ton tai`);
    }

    if (!room.isAvailable()) {
      throw new Error(
        `Phong ${roomNumber} hien khong co san (trang thai: ${room.status})`,
      );
    }

    const existingBooking =
      await this.bookingRepo.findActiveByRoomNumber(roomNumber);
    if (existingBooking) {
      throw new Error(`Phong ${roomNumber} da co nguoi dat`);
    }

    const booking = new Booking({
      guestName,
      guestEmail,
      guestPhone,
      roomNumber,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      numberOfGuests,
      status: BookingStatus.PENDING,
      createdAt: new Date(),
    });

    booking.calculateTotalPrice(room.pricePerNight);

    await this.bookingRepo.save(booking);

    console.log(
      `[BookingService] Dat phong thanh cong! Tong tien: ${booking.totalPrice} VND`,
    );

    return booking;
  }

  public async confirmBooking(bookingId: string): Promise<Booking> {
    console.log(`[BookingService] Dang xac nhan booking: ${bookingId}...`);

    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw new Error(`Khong tim thay booking: ${bookingId}`);
    }

    booking.confirm();

    await this.bookingRepo.save(booking);

    console.log(`[BookingService] Booking ${bookingId} da duoc xac nhan`);
    return booking;
  }

  public async checkInBooking(bookingId: string): Promise<Booking> {
    console.log(`[BookingService] Dang check-in booking: ${bookingId}...`);

    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw new Error(`Khong tim thay booking: ${bookingId}`);
    }

    booking.checkIn();

    const room = await this.roomRepo.findByRoomNumber(booking.roomNumber);
    if (room) {
      room.markAsOccupied();
      await this.roomRepo.save(room);
    }

    await this.bookingRepo.save(booking);

    console.log(
      `[BookingService] Khach ${booking.guestName} da check-in phong ${booking.roomNumber}`,
    );
    return booking;
  }

  public async checkOutBooking(bookingId: string): Promise<Booking> {
    console.log(`[BookingService] Dang check-out booking: ${bookingId}...`);

    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw new Error(`Khong tim thay booking: ${bookingId}`);
    }

    booking.checkOut();

    const room = await this.roomRepo.findByRoomNumber(booking.roomNumber);
    if (room) {
      room.markAsAvailable();
      await this.roomRepo.save(room);
    }

    await this.bookingRepo.save(booking);

    console.log(
      `[BookingService] Khach ${booking.guestName} da check-out phong ${booking.roomNumber}`,
    );
    return booking;
  }

  public async cancelBooking(bookingId: string): Promise<Booking> {
    console.log(`[BookingService] Dang huy booking: ${bookingId}...`);

    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw new Error(`Khong tim thay booking: ${bookingId}`);
    }

    booking.cancel();

    const room = await this.roomRepo.findByRoomNumber(booking.roomNumber);
    if (room && !room.isAvailable()) {
      room.markAsAvailable();
      await this.roomRepo.save(room);
    }

    await this.bookingRepo.save(booking);

    console.log(`[BookingService] Booking ${bookingId} da bi huy`);
    return booking;
  }

  public async getAllBookings(): Promise<Booking[]> {
    return this.bookingRepo.getAll();
  }

  public async getBookingById(bookingId: string): Promise<Booking | null> {
    return this.bookingRepo.findById(bookingId);
  }
}
