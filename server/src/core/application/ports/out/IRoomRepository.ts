import type { Room } from "../../../domain/Room.js";

export interface IRoomRepository {
  save(room: Room): Promise<void>;

  findByRoomNumber(roomNumber: string): Promise<Room | null>;

  findAvailableRooms(): Promise<Room[]>;

  getAll(): Promise<Room[]>;
}
