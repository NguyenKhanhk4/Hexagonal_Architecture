import { describe, it, expect, beforeEach } from "@jest/globals";
import { Room, RoomType, RoomStatus } from "./Room.js";
import type { RoomProps } from "./Room.js";
import { RoomMapper } from "../../adapters/driven/persistence/mappers/RoomMapper.js";


describe("Room Domain Entity", () => {

    //Kiem tra logic khoi tao CONSTRUCTOR & GETTERS

    describe("1. Khoi tao room va getter", () =>{
        it("1.1 Nen tao mot phong thanh cong va tu gan trang thai la AVAILABLE neu khong truyen vao", () =>{
        // Arrange(chuan bi du lieu dau vao)
        const props = {
            roomNumber: "101",
            type:RoomType.SINGLE,
            pricePerNight: 500000,
        } as RoomProps;

        //Act( Thuc thi viec khoi tao class room)
        const room = new Room(props);

        // Assert(xac nhan ket qua thuc te co dung nhu ky vong)
        expect(room.roomNumber).toBe("101");
        expect(room.type).toBe(RoomType.SINGLE);
        expect(room.pricePerNight).toBe(500000);
        expect(room.status).toBe(RoomStatus.AVAILABLE);
        expect(room.isAvailable()).toBe(true);
        expect(room.id).toBeUndefined();
        expect(room.description).toBeUndefined();
    });

        it("1.2 Nen giu nguyen trang thai neu khoi tao phong truyen san status", () =>{
            const props = {
                roomNumber: "103",
                type: RoomType.SUITE,
                pricePerNight: 2000000,
                status: RoomStatus.OCCUPIED
            }as RoomProps;

            const room = new Room(props);

            expect(room.status).toBe(RoomStatus.OCCUPIED);
            expect(room.isAvailable()).toBe(false);
        });

        it("1.3 Nen bao loi neu tao phong voi gia(pricePerNight) la so am", () => {
            const props = {
                roomNumber:"102",
                type: RoomType.DOUBLE,
                pricePerNight: -50000
            } as RoomProps;

            expect(() =>{
                new Room(props);
            }).toThrow("Gia phong phai lon hon 0");
        });

        it("1.4 Nen bao loi neu tao phong voi gia(pricePerNigth) = 0", ()=>{
            const props ={
                roomNumber:"104",
                type: RoomType.SINGLE,
                pricePerNight: 0
            } as RoomProps;

            expect(() =>{
                new Room(props);
            }).toThrow("Gia phong phai lon hon 0");
        });

        it("1.5 Nen nhan va tra ve dung cac truong tuy chon nhu id va description", ()=>{
            const props = {
                id: "room-uuid-123",
                roomNumber: "105",
                type: RoomType.DELUXE,
                pricePerNight: 1500000,
                description: "Phong VIP co view bien",
                status: RoomStatus.AVAILABLE
            } as RoomProps;

            const room = new Room(props);

            expect(room.id).toBe("room-uuid-123");
            expect(room.description).toBe("Phong VIP co view bien");
        });
    })
    
    // Kiem tra logic thay doi trang thai

    describe("2. Thay doi trang thai Room", () =>{
        
        let room: Room;
        // Tao 1 phong moi o trang thai AVAILABLE truoc moi bai test
        beforeEach(() =>{
            const props = {
                roomNumber: "201",
                type: RoomType.DELUXE,
                pricePerNight: 1000000
            } as RoomProps;
            room = new Room(props);
        });

        it("2.1 Nen chuyen trang thai sang OCCUPIED khi goi markAsOccupied()", () =>{
            room.markAsOccupied();
            expect(room.status).toBe(RoomStatus.OCCUPIED);
            expect(room.isAvailable()).toBe(false);
        });

        it("2.2 Nen bao loi khi cho thue phong nhung phong dang bao tri", () =>{
            room.markAsMaintenance(); //chuan bi cho phong di bao tri
            expect(() =>{
                room.markAsOccupied(); // co tinh cho thue
            }).toThrow("Phong dang bao tri, khong the cho thue");
        });

        it("2.3 Nen chuyen trang thai sang MAINTENANCE khi goi markAsMaintenance()", () =>{
            room.markAsMaintenance();
            expect(room.status).toBe(RoomStatus.MAINTENANCE);
            expect(room.isAvailable()).toBe(false);
        });

        it("2.4 Nen bao loi khi dem phong di bao tri nhung phong dang co khach", () =>{
            room.markAsOccupied();
            expect(() =>{
                room.markAsMaintenance();
            }).toThrow("Phong dang co khach, khong the bao tri ngay");
        });

        it("2.5 Nen chuyen trang thai ve AVAILABLE khi khach tra phong", () =>{
            room.markAsOccupied;
            room.markAsAvailable;
            expect(room.status).toBe(RoomStatus.AVAILABLE);
            expect(room.isAvailable()).toBe(true)
        });

        it("2.6 Nen chuyen trang thai ve AVAILABLE khi sua chua xong", () =>{
            room.markAsMaintenance;
            room.markAsAvailable;
            expect(room.status).toBe(RoomStatus.AVAILABLE);
            expect(room.isAvailable()).toBe(true);
        });
    });

});