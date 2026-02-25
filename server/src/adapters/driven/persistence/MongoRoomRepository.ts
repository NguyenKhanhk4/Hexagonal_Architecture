import type { IRoomRepository } from "../../../core/application/ports/out/IRoomRepository.js";
import type { Room } from "../../../core/domain/Room.js";
import { RoomModel } from "./schemas/RoomSchemas.js";
import { RoomMapper } from "./mappers/RoomMapper.js";

export class MongoRoomRepository implements IRoomRepository {
  async findByRoomNumber(roomNumber: string): Promise<Room | null> {
    const doc = await RoomModel.findOne({ roomNumber });
    if (!doc) {
      return null;
    }
    return RoomMapper.toDomain(doc);
  }

  async findAvailableRooms(): Promise<Room[]> {
    const docs = await RoomModel.find({ status: "AVAILABLE" });
    return docs.map((doc) => RoomMapper.toDomain(doc));
  }

  async save(room: Room): Promise<void> {
    const rawData = RoomMapper.toPersistence(room);
    await RoomModel.findOneAndUpdate(
      { roomNumber: rawData.roomNumber },
      rawData,
      { upsert: true, new: true },
    );
  }

  async getAll(): Promise<Room[]> {
    const docs = await RoomModel.find().sort({ roomNumber: 1 });
    return docs.map((doc) => RoomMapper.toDomain(doc));
  }
}
