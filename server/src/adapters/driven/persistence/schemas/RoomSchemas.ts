import mongoose, { Schema, Document } from "mongoose";

export interface IRoomDoc extends Document {
  roomNumber: string;
  type: string;
  pricePerNight: number;
  status: string;
  description?: string;
}

const RoomSchema = new Schema({
  roomNumber: { type: String, required: true, unique: true, index: true },
  type: { type: String, required: true },
  pricePerNight: { type: Number, required: true },
  status: { type: String, required: true, default: "AVAILABLE" },
  description: { type: String },
});

export const RoomModel = mongoose.model<IRoomDoc>("Room", RoomSchema);
