import { describe, it, expect, beforeEach } from "@jest/globals";
import { Booking, BookingStatus} from "./Booking.js";
import type { BookingProps } from "./Booking.js";
import { BookingMapper } from "../../adapters/driven/persistence/mappers/BookingMapper.js";

describe("Booking Domain Entity", () =>{
    // moc thoi gian chuan de dung chung cho cac bai test
    const validCheckIn = new Date("2026-03-01T14:00:00Z");
    const validCheckOut = new Date("2026-03-05T12:00:00Z"); // 4 dem

    // Khoi tao getters va validation ngay thang

    describe("1. Khoi tao Booking va check Validate", () =>{
        
        it("1.1 Nen tao booking thanh cong voi cac gia tri mac dinh (PENDING, createAt, numberOfGuest = 1", () =>{
            const props = {
                guestName: "Nguyen Van A",
                guestEmail:"a@gmail.com",
                guestPhone:"0123456789",
                roomNumber:"101",
                checkInDate: validCheckIn,
                checkOutDate: validCheckOut,
                numberOfGuests: 0 // truyen vao so <= 0 de test logic tu gan = 1
            } as BookingProps;

            const booking = new Booking(props);

            expect(booking.guestName).toBe("Nguyen Van A");
            expect(booking.guestEmail).toBe("a@gmail.com");
            expect(booking.guestPhone).toBe("0123456789");
            expect(booking.roomNumber).toBe("101");
            expect(booking.checkInDate).toBe(validCheckIn);
            expect(booking.checkOutDate).toBe(validCheckOut);
            // Kiem tra cac gia tri tu dong gan
            expect(booking.status).toBe(BookingStatus.PENDING);
            expect(booking.numberOfGuests).toBe(1);
            expect(booking.createdAt).toBeInstanceOf(Date);
            expect(booking.totalPrice).toBeUndefined();
            expect(booking.id).toBeUndefined();
        });

        it("1.2 Nen giu nguyen du lieu neu truyen vao day du cac truong Optional", ()=>{
            const pastDate = new Date("2026-01-01T00:00:00Z");
            const props = {
                id: "booking-123",
                guestName: "Nguyen Van B",
                guestEmail: "b@gamil.com",
                guestPhone: "0987654321",
                roomNumber: "102",
                checkInDate: validCheckIn,
                checkOutDate: validCheckOut,
                numberOfGuests: 3,
                totalPrice: 2000000,
                status: BookingStatus.CONFIRMED,
                createdAt: pastDate
            } as BookingProps;

            const booking = new Booking(props);

            expect(booking.id).toBe("booking-123");
            expect(booking.numberOfGuests).toBe(3);
            expect(booking.totalPrice).toBe(2000000);
            expect(booking.status).toBe(BookingStatus.CONFIRMED);
            expect(booking.createdAt).toBe(pastDate);
        });

        it("Nen bao loi ngay checkout truoc ngay checkin", () =>{
            const props = {
                guestName: "Test",
                guestEmail: "testgmail@.com",
                guestPhone: "123",
                roomNumber: "101",
                checkInDate: new Date("2026-03-05T14:00:00Z"),
                checkOutDate: new Date("2026-03-03T12:00:00Z"),
                numberOfGuests: 2
            } as BookingProps;

            expect(() => new Booking(props)).toThrow("Ngay tra phong phai sau ngay nhan phong");
        });

        it("1.4 Nen bao loi neu ngay checkout trung voi checkin", () =>{
            const sameDate = new Date("2026-03-01T14:00:00Z");
            const props = {
                guestName: "Test",
                guestEmail: "testgmail@.com",
                guestPhone: "123",
                roomNumber: "101",
                checkInDate: sameDate,
                checkOutDate: sameDate,
                numberOfGuests: 2
            } as BookingProps;

            expect(() => new Booking(props)).toThrow("Ngay tra phong phai sau ngay nhan phong");
        });

        it("1.5 Nen tu gan so luong khach = 1 neu khong truyen numberOfGuests", () =>{
            const props = {
                guestName: "Test",
                guestEmail: "test@gmail.com",
                guestPhone: "123",
                roomNumber: "101",
                checkInDate: validCheckIn,
                checkOutDate: validCheckOut
            } as BookingProps;

            const booking = new Booking(props);

            expect(booking.numberOfGuests).toBe(1);
        });

        // Kiem tra cac ham nghiep vu tinh tien

        describe("2. Cac ham nghiep vu", () => {
            let booking: Booking;

            beforeEach(() =>{
                booking = new Booking({
                    guestName: "Old Name",
                    guestEmail: "old@gmail.com",
                    guestPhone: "000",
                    roomNumber: "101",
                    checkInDate: validCheckIn,
                    checkOutDate: validCheckOut,
                    numberOfGuests: 2
                } as BookingProps);
            });

            it("2.1 Nen dem chinh xac so dem luu tru", () =>{
                expect(booking.getNumberOfNights()).toBe(4);
            });

            it("2.2 Nen tinh chinh xac tong tien", () =>{
                const pricePerNight = 500000;
                booking.calculateTotalPrice(pricePerNight);
                expect(booking.totalPrice).toBe(2000000);
            });

            it("2.3 Nen cap nhat dung thong tin khach hang", () =>{
                booking.updateGuestInfo("New Name", "new@gmail.com", "999");
                expect(booking.guestName).toBe("New Name");
                expect(booking.guestEmail).toBe("new@gmail.com");
                expect(booking.guestPhone).toBe("999");
            });
        });

        // Chuyen doi trang thai booking

        describe("3.Thay doi trang thai booking", () =>{
            let booking: Booking;

            beforeEach(() => {
                // Mac dinh la pending
                booking = new Booking({
                    guestName: "Test",
                    guestEmail: "test@gmail.com",
                    guestPhone: "123",
                    roomNumber: "101",
                    checkInDate: validCheckIn,
                    checkOutDate: validCheckOut,
                    numberOfGuests: 2
                } as BookingProps);
            });

            // Ham Confirm
            it("3.1 Nen confirm thanh cong khi dang o trang thai Pending", () => {
                booking.confirm();
                expect(booking.status).toBe(BookingStatus.CONFIRMED);
            });

            it("3.2 Nen bao loi khi co confirm booking khi khong phai Pending", () => {
                booking.confirm();
                expect(() => booking.confirm()).toThrow("Chi co the xac nhan booking dang o trang thai PENDING")
            });

            //Ham CheckIn
            it("3.3 Nen check-in thanh cong khi booking da Confirmed", () => {
                booking.confirm();
                booking.checkIn();
                expect(booking.status).toBe(BookingStatus.CHECKED_IN)
            });

            it("3.4 Nen bao loi khi co check_in nhung booking chua Confirmed", () => {
                //dang pending ma check in luon
                expect(() => booking.checkIn()).toThrow("Chi co the check-in khi booking da duoc CONFIRMED");
            });

            it("3.5 Nen check-out thanh cong khi khach da checked-in", () => {
                booking.confirm();
                booking.checkIn();
                booking.checkOut();
                expect(booking.status).toBe(BookingStatus.CHECKED_OUT);
            });

            it("3.6 Nen bao loi khi khach co check-out ma chua checked-in", () => {
                booking.confirm();
                expect(() => booking.checkOut()).toThrow("Chi co the check-out khi khach da CHECK_IN");
            });

            //Ham Cancel          
            it("3.7 Nen huy thanh cong khi booking dang Pending", () => {
                booking.cancel();
                expect(booking.status).toBe(BookingStatus.CANCELLED);
            });

            it("3.8 Nen huy thanh cong khi booking da Confirm", () => {
                booking.confirm();
                booking.cancel();
                expect(booking.status).toBe(BookingStatus.CANCELLED);
            });

            it("3.9 Nen bao loi khi co huy booking da check-in", () => {
                booking.confirm();
                booking.checkIn();
                expect(() => booking.cancel()).toThrow("Khong the huy booking da check-in hoac check-out");
            });

            it("3.10 Nen bao loi khi co huy booking da check-out", () =>{
                booking.confirm();
                booking.checkIn();
                booking.checkOut();
                expect(() => booking.cancel()).toThrow("Khong the huy booking da check-in hoac check-out");
            });
        });

    });
});