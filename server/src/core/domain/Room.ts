export enum RoomType {
  SINGLE = "SINGLE",
  DOUBLE = "DOUBLE",
  SUITE = "SUITE",
  DELUXE = "DELUXE",
}

export enum RoomStatus {
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  MAINTENANCE = "MAINTENANCE",
}

export interface RoomProps {
  id?: string;
  roomNumber: string;
  type: RoomType;
  pricePerNight: number;
  status: RoomStatus;
  description?: string;
}

export class Room {
  private props: RoomProps;

  constructor(props: RoomProps) {
    this.props = props;

    if (!this.props.status) {
      this.props.status = RoomStatus.AVAILABLE;
    }

    if (this.props.pricePerNight <= 0) {
      throw new Error("Gia phong phai lon hon 0");
    }
  }

  public markAsOccupied(): void {
    if (this.props.status === RoomStatus.MAINTENANCE) {
      throw new Error("Phong dang bao tri, khong the cho thue");
    }
    this.props.status = RoomStatus.OCCUPIED;
  }

  public markAsAvailable(): void {
    this.props.status = RoomStatus.AVAILABLE;
  }

  public markAsMaintenance(): void {
    if (this.props.status === RoomStatus.OCCUPIED) {
      throw new Error("Phong dang co khach, khong the bao tri ngay");
    }
    this.props.status = RoomStatus.MAINTENANCE;
  }

  public isAvailable(): boolean {
    return this.props.status === RoomStatus.AVAILABLE;
  }

  get id() {
    return this.props.id;
  }
  get roomNumber() {
    return this.props.roomNumber;
  }
  get type() {
    return this.props.type;
  }
  get pricePerNight() {
    return this.props.pricePerNight;
  }
  get status() {
    return this.props.status;
  }
  get description() {
    return this.props.description;
  }
}
