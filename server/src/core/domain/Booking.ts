export enum BookingStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CHECKED_IN = "CHECKED_IN",
  CHECKED_OUT = "CHECKED_OUT",
  CANCELLED = "CANCELLED",
}

export interface BookingProps {
  id?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  totalPrice?: number;
  status: BookingStatus;
  createdAt: Date;
}

export class Booking {
  private props: BookingProps;

  constructor(props: BookingProps) {
    this.props = props;

    if (!this.props.createdAt) {
      this.props.createdAt = new Date();
    }

    if (!this.props.status) {
      this.props.status = BookingStatus.PENDING;
    }

    if (!this.props.numberOfGuests || this.props.numberOfGuests <= 0) {
      this.props.numberOfGuests = 1;
    }

    this.validateDates();
  }

  private validateDates(): void {
    const checkIn = new Date(this.props.checkInDate);
    const checkOut = new Date(this.props.checkOutDate);

    if (checkOut <= checkIn) {
      throw new Error("Ngay tra phong phai sau ngay nhan phong");
    }
  }

  public getNumberOfNights(): number {
    const checkIn = new Date(this.props.checkInDate);
    const checkOut = new Date(this.props.checkOutDate);
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  public calculateTotalPrice(pricePerNight: number): void {
    const nights = this.getNumberOfNights();
    this.props.totalPrice = nights * pricePerNight;
  }

  public confirm(): void {
    if (this.props.status !== BookingStatus.PENDING) {
      throw new Error("Chi co the xac nhan booking dang o trang thai PENDING");
    }
    this.props.status = BookingStatus.CONFIRMED;
  }

  public checkIn(): void {
    if (this.props.status !== BookingStatus.CONFIRMED) {
      throw new Error("Chi co the check-in khi booking da duoc CONFIRMED");
    }
    this.props.status = BookingStatus.CHECKED_IN;
  }

  public checkOut(): void {
    if (this.props.status !== BookingStatus.CHECKED_IN) {
      throw new Error("Chi co the check-out khi khach da CHECK_IN");
    }
    this.props.status = BookingStatus.CHECKED_OUT;
  }

  public cancel(): void {
    if (
      this.props.status === BookingStatus.CHECKED_IN ||
      this.props.status === BookingStatus.CHECKED_OUT
    ) {
      throw new Error("Khong the huy booking da check-in hoac check-out");
    }
    this.props.status = BookingStatus.CANCELLED;
  }

  public updateGuestInfo(name: string, email: string, phone: string): void {
    this.props.guestName = name;
    this.props.guestEmail = email;
    this.props.guestPhone = phone;
  }

  get id() {
    return this.props.id;
  }
  get guestName() {
    return this.props.guestName;
  }
  get guestEmail() {
    return this.props.guestEmail;
  }
  get guestPhone() {
    return this.props.guestPhone;
  }
  get roomNumber() {
    return this.props.roomNumber;
  }
  get checkInDate() {
    return this.props.checkInDate;
  }
  get checkOutDate() {
    return this.props.checkOutDate;
  }
  get numberOfGuests() {
    return this.props.numberOfGuests;
  }
  get totalPrice() {
    return this.props.totalPrice;
  }
  get status() {
    return this.props.status;
  }
  get createdAt() {
    return this.props.createdAt;
  }
}
