import type { Room } from "../../../domain/Room.js";
import type { RoomType } from "../../../domain/Room.js";

export interface IRoomUseCase {
  addRoom(
    roomNumber: string,
    type: RoomType,
    pricePerNight: number,
    description?: string,
  ): Promise<Room>;

  getAvailableRooms(): Promise<Room[]>;

  getAllRooms(): Promise<Room[]>;

  getRoomByNumber(roomNumber: string): Promise<Room | null>;
}
