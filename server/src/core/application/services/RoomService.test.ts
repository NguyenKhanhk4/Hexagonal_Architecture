import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { RoomService } from "./RoomService.js";
import { Room, RoomType, RoomStatus } from "../../domain/Room.js";
import type { IRoomRepository } from "../ports/out/IRoomRepository.js";

describe("RoomService Application Service", () => {
  let roomService: RoomService;
  let mockRoomRepo: jest.Mocked<IRoomRepository>;

  beforeEach(() => {
    // khoi tao DB gia truoc moi bai test de kh bi lan lon du lieu
    //jest.fn() tao ra 1 ham gia, jest se theo doi xem ham nay co dc goi kh
    mockRoomRepo = {
      findByRoomNumber: jest.fn(),
      save: jest.fn(),
      findAvailableRooms: jest.fn(),
      getAll: jest.fn(),
    } as unknown as jest.Mocked<IRoomRepository>;

    // inject DB gia vao service
    roomService = new RoomService(mockRoomRepo);
  });

  // Add Room
  describe("1. Them phong moi", () => {
    it("1.1 Nen them phong thanh cong va luu vao DB neu phong chua ton tai", async () => {
      //Arrange: bao cho DB gia biet -> khi bi goi findByRoomNumber hay tra ve null (chua co phong)
      mockRoomRepo.findByRoomNumber.mockResolvedValue(null);

      // Act: goi ham thuc te
      const result = await roomService.addRoom(
        "101",
        RoomType.SINGLE,
        500000,
        "Phong Dep",
      );

      //Arrert
      // Dam bao ham tim kiem co duoc goi voi dung ma phong 101
      expect(mockRoomRepo.findByRoomNumber).toHaveBeenCalledWith("101");

      //Dam bao ham save da duoc goi dung 1 lan
      expect(mockRoomRepo.save).toHaveBeenCalledTimes(1);

      //Dam bao ket qua tra ve la mot object Room chuan xac
      expect(result).toBeInstanceOf(Room);
      expect(result.roomNumber).toBe("101");
      expect(result.status).toBe(RoomStatus.AVAILABLE);
    });

    it("Nen bao loi va khong luu DB neu phong da ton tai", async () => {
      // tao 1 phong co san va luu vao DB gia
      const existingRoom = new Room({
        roomNumber: "102",
        type: RoomType.DOUBLE,
        pricePerNight: 800000,
        status: RoomStatus.AVAILABLE,
      });

      //bao Db gia khi bi goi hay tra ra exitingRoom
      mockRoomRepo.findByRoomNumber.mockResolvedValue(existingRoom);

      //Voi ham async(bat dong bo), de test loi ta phai dung cau truc await expect(...).reject.toThrow(...)
      await expect(
        roomService.addRoom("102", RoomType.DOUBLE, 800000),
      ).rejects.toThrow("Phong 102 da ton tai trong he thong");
    });
  });

  // Lay danh sach(Queries)
  describe("Truy van du lieu phong", () => {
    it("2.1 Nen lay danh sach tat ca cac phong", async () => {
      const fakeRoom = [
        new Room({
          roomNumber: "101",
          type: RoomType.SINGLE,
          pricePerNight: 500,
          status: RoomStatus.AVAILABLE,
        }),
        new Room({
          roomNumber: "102",
          type: RoomType.DOUBLE,
          pricePerNight: 1000,
          status: RoomStatus.AVAILABLE,
        }),
      ];

      mockRoomRepo.getAll.mockResolvedValue(fakeRoom);

      const result = await roomService.getAllRooms();

      expect(mockRoomRepo.getAll).toHaveBeenCalledTimes(1);
      expect(result.length).toBe(2);
      expect(result).toEqual(fakeRoom);
    });

    it("2.2 Nen lay danh sach cac phong con trong", async () => {
      const fakeAvailableRoom = [
        new Room({
          roomNumber: "101",
          type: RoomType.SINGLE,
          pricePerNight: 500,
          status: RoomStatus.AVAILABLE,
        }),
      ];
      mockRoomRepo.findAvailableRooms.mockResolvedValue(fakeAvailableRoom);

      const result = await roomService.getAvailableRooms();

      expect(mockRoomRepo.findAvailableRooms).toHaveBeenCalledTimes(1);
      expect(result.length).toBe(1);
      expect(result[0]?.roomNumber).toBe("101");
    });

    it("2.3 Nen lay dung 1 phong theo ma phong", async () => {
      const fakeRoom = new Room({
        roomNumber: "VIP",
        type: RoomType.SUITE,
        pricePerNight: 5000000,
        status: RoomStatus.AVAILABLE,
      });
      mockRoomRepo.findByRoomNumber.mockResolvedValue(fakeRoom);

      const result = await roomService.getRoomByNumber("VIP");

      expect(mockRoomRepo.findByRoomNumber).toHaveBeenCalledWith("VIP");
      expect(result).not.toBeNull;
      expect(result?.roomNumber).toBe("VIP");
    });

    it("2.4 Nen tra ve null neu tim ma phong 0 ton tai", async () => {
      mockRoomRepo.findByRoomNumber.mockResolvedValue(null);
      const result = await roomService.getRoomByNumber("GHOST");

      expect(mockRoomRepo.findByRoomNumber).toHaveBeenLastCalledWith("GHOST");
      expect(result).toBeNull;
    });
  });
});
