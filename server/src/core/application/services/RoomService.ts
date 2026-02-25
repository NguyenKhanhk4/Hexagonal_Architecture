import { Room, RoomStatus } from "../../domain/Room.js";
import type { IRoomRepository } from "../ports/out/IRoomRepository.js";
import type { IRoomUseCase } from "../ports/in/IRoomUseCase.js";
import type { RoomType } from "../../domain/Room.js";

export class RoomService implements IRoomUseCase {
  private roomRepo: IRoomRepository;

  constructor(roomRepo: IRoomRepository) {
    this.roomRepo = roomRepo;
  }

  public async addRoom(
    roomNumber: string,
    type: RoomType,
    pricePerNight: number,
    description?: string,
  ): Promise<Room> {
    console.log(`[RoomService] Dang them phong ${roomNumber}...`);

    const existingRoom = await this.roomRepo.findByRoomNumber(roomNumber);
    if (existingRoom) {
      throw new Error(`Phong ${roomNumber} da ton tai trong he thong`);
    }

    const room = new Room({
      roomNumber,
      type,
      pricePerNight,
      status: RoomStatus.AVAILABLE,
      description,
    });

    await this.roomRepo.save(room);

    console.log(
      `[RoomService] Da them phong ${roomNumber} thanh cong (${type} - ${pricePerNight} VND/dem)`,
    );

    return room;
  }

  public async getAvailableRooms(): Promise<Room[]> {
    return this.roomRepo.findAvailableRooms();
  }

  public async getAllRooms(): Promise<Room[]> {
    return this.roomRepo.getAll();
  }

  public async getRoomByNumber(roomNumber: string): Promise<Room | null> {
    return this.roomRepo.findByRoomNumber(roomNumber);
  }
}
