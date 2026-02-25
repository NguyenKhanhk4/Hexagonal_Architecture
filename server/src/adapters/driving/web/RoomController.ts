import type { Request, Response } from "express";
import type { IRoomUseCase } from "../../../core/application/ports/in/IRoomUseCase.js";
import { RoomType } from "../../../core/domain/Room.js";

export class RoomController {
  private service: IRoomUseCase;

  constructor(service: IRoomUseCase) {
    this.service = service;
  }

  public addRoom = async (req: Request, res: Response): Promise<void> => {
    try {
      const { roomNumber, type, pricePerNight, description } = req.body;

      if (!roomNumber || !type || !pricePerNight) {
        res.status(400).json({
          error: "Thieu thong tin (roomNumber, type, pricePerNight)",
        });
        return;
      }

      if (!Object.values(RoomType).includes(type)) {
        res.status(400).json({
          error: `Loai phong khong hop le. Chon: ${Object.values(RoomType).join(", ")}`,
        });
        return;
      }

      const result = await this.service.addRoom(
        roomNumber,
        type,
        pricePerNight,
        description,
      );

      res.status(201).json({
        message: "Them phong thanh cong!",
        data: {
          roomNumber: result.roomNumber,
          type: result.type,
          pricePerNight: result.pricePerNight,
          status: result.status,
          description: result.description,
        },
      });
    } catch (error: any) {
      console.error("Loi them phong:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public getAllRooms = async (_req: Request, res: Response): Promise<void> => {
    try {
      const rooms = await this.service.getAllRooms();

      res.status(200).json({
        message: "Lay danh sach phong thanh cong!",
        data: rooms.map((r) => ({
          roomNumber: r.roomNumber,
          type: r.type,
          pricePerNight: r.pricePerNight,
          status: r.status,
          description: r.description,
        })),
      });
    } catch (error: any) {
      console.error("Loi lay danh sach phong:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public getAvailableRooms = async (
    _req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const rooms = await this.service.getAvailableRooms();

      res.status(200).json({
        message: "Lay danh sach phong trong thanh cong!",
        data: rooms.map((r) => ({
          roomNumber: r.roomNumber,
          type: r.type,
          pricePerNight: r.pricePerNight,
          status: r.status,
          description: r.description,
        })),
      });
    } catch (error: any) {
      console.error("Loi lay phong trong:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };

  public getRoomByNumber = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const roomNumber = req.params.roomNumber as string;
      const room = await this.service.getRoomByNumber(roomNumber);

      if (!room) {
        res.status(404).json({ error: `Khong tim thay phong ${roomNumber}` });
        return;
      }

      res.status(200).json({
        data: {
          roomNumber: room.roomNumber,
          type: room.type,
          pricePerNight: room.pricePerNight,
          status: room.status,
          description: room.description,
        },
      });
    } catch (error: any) {
      console.error("Loi tim phong:", error);
      res.status(500).json({ error: "Loi he thong: " + error.message });
    }
  };
}
