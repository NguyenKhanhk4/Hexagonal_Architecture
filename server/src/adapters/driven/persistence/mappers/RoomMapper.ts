import { Room, RoomType, RoomStatus } from "../../../../core/domain/Room.js";
import type { IRoomDoc } from "../schemas/RoomSchemas.js";

export class RoomMapper {
  static toDomain(doc: IRoomDoc): Room {
    return new Room({
      id: doc._id.toString(),
      roomNumber: doc.roomNumber,
      type: doc.type as RoomType,
      pricePerNight: doc.pricePerNight,
      status: doc.status as RoomStatus,
      description: doc.description,
    });
  }

  static toPersistence(entity: Room): any {
    return {
      roomNumber: entity.roomNumber,
      type: entity.type,
      pricePerNight: entity.pricePerNight,
      status: entity.status,
      description: entity.description,
    };
  }
}
