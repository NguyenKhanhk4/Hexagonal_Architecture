import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

interface Room {
  roomNumber: string;
  type: string;
  pricePerNight: number;
  status: string;
}

interface BookingResult {
  id: string;
  guestName: string;
  guestEmail: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: string;
  createdAt: string;
}

const statusColor: Record<string, string> = {
  PENDING: "#ffc107",
  CONFIRMED: "#17a2b8",
  CHECKED_IN: "#28a745",
  CHECKED_OUT: "#6c757d",
  CANCELLED: "#dc3545",
};

export default function BookingsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<BookingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [guestName, setGuestName] = useState("Nguyen Van A");
  const [guestEmail, setGuestEmail] = useState("nguyenvana@email.com");
  const [guestPhone, setGuestPhone] = useState("0901234567");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState(1);

  useEffect(() => {
    fetchRooms();
    fetchBookings();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms`);
      setRooms(res.data.data || []);
    } catch {
      /* ignore */
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings`);
      setBookings(res.data.data || []);
    } catch {
      /* ignore */
    }
  };

  const handleBookRoom = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/bookings`, {
        guestName,
        guestEmail,
        guestPhone,
        roomNumber: selectedRoom,
        checkInDate,
        checkOutDate,
        numberOfGuests,
      });
      setMessage(
        `Dat phong thanh cong! Tong tien: ${res.data.data.totalPrice?.toLocaleString()} VND`,
      );
      fetchBookings();
      fetchRooms();
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      setMessage("Loi: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = async (id: string, action: string) => {
    setLoading(true);
    try {
      const res = await axios.patch(`${API_URL}/bookings/${id}/${action}`);
      setMessage(res.data.message);
      fetchBookings();
      fetchRooms();
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { error?: string } };
        message?: string;
      };
      setMessage("Loi: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Dat Phong & Quan Ly Booking</h2>

      {message && (
        <div
          style={{
            padding: "10px 15px",
            background: "#d1ecf1",
            border: "1px solid #bee5eb",
            borderRadius: "5px",
            marginBottom: "20px",
          }}
        >
          {message}
          <button
            onClick={() => setMessage("")}
            style={{
              float: "right",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            X
          </button>
        </div>
      )}

      <div
        style={{
          border: "1px solid #ccc",
          padding: "20px",
          borderRadius: "8px",
          maxWidth: "450px",
          marginBottom: "30px",
        }}
      >
        <h3>Tao Booking Moi</h3>
        <label>Ten khach:</label>
        <br />
        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>Email:</label>
        <br />
        <input
          type="email"
          value={guestEmail}
          onChange={(e) => setGuestEmail(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>So DT:</label>
        <br />
        <input
          type="text"
          value={guestPhone}
          onChange={(e) => setGuestPhone(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>Chon phong:</label>
        <br />
        <select
          value={selectedRoom}
          onChange={(e) => setSelectedRoom(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        >
          <option value="">-- Chon phong --</option>
          {rooms
            .filter((r) => r.status === "AVAILABLE")
            .map((r) => (
              <option key={r.roomNumber} value={r.roomNumber}>
                Phong {r.roomNumber} ({r.type}) -{" "}
                {r.pricePerNight.toLocaleString()} VND/dem
              </option>
            ))}
        </select>
        <label>Check-in:</label>
        <br />
        <input
          type="date"
          value={checkInDate}
          onChange={(e) => setCheckInDate(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>Check-out:</label>
        <br />
        <input
          type="date"
          value={checkOutDate}
          onChange={(e) => setCheckOutDate(e.target.value)}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>So khach:</label>
        <br />
        <input
          type="number"
          min={1}
          value={numberOfGuests}
          onChange={(e) => setNumberOfGuests(Number(e.target.value))}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <button
          onClick={handleBookRoom}
          disabled={loading || !selectedRoom || !checkInDate || !checkOutDate}
          style={{
            width: "100%",
            padding: "10px",
            background: "#28a745",
            color: "white",
            border: "none",
            cursor: "pointer",
            borderRadius: "4px",
          }}
        >
          {loading ? "Dang xu ly..." : "DAT PHONG"}
        </button>
      </div>

      <h3>Danh Sach Booking ({bookings.length})</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#343a40", color: "white" }}>
            <th style={{ padding: "8px", textAlign: "left" }}>Khach</th>
            <th style={{ padding: "8px" }}>Phong</th>
            <th style={{ padding: "8px" }}>Check-in</th>
            <th style={{ padding: "8px" }}>Check-out</th>
            <th style={{ padding: "8px" }}>Tong tien</th>
            <th style={{ padding: "8px" }}>Trang thai</th>
            <th style={{ padding: "8px" }}>Thao tac</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: "8px" }}>
                {b.guestName}
                <br />
                <small>{b.guestEmail}</small>
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                {b.roomNumber}
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                {new Date(b.checkInDate).toLocaleDateString("vi-VN")}
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                {new Date(b.checkOutDate).toLocaleDateString("vi-VN")}
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                {b.totalPrice?.toLocaleString()} VND
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: "4px",
                    color: "white",
                    background: statusColor[b.status] || "#000",
                    fontSize: "12px",
                  }}
                >
                  {b.status}
                </span>
              </td>
              <td style={{ padding: "8px", textAlign: "center" }}>
                {b.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => handleBookingAction(b.id, "confirm")}
                      style={{
                        margin: "2px",
                        padding: "4px 8px",
                        background: "#17a2b8",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "3px",
                        fontSize: "11px",
                      }}
                    >
                      Xac nhan
                    </button>
                    <button
                      onClick={() => handleBookingAction(b.id, "cancel")}
                      style={{
                        margin: "2px",
                        padding: "4px 8px",
                        background: "#dc3545",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "3px",
                        fontSize: "11px",
                      }}
                    >
                      Huy
                    </button>
                  </>
                )}
                {b.status === "CONFIRMED" && (
                  <>
                    <button
                      onClick={() => handleBookingAction(b.id, "checkin")}
                      style={{
                        margin: "2px",
                        padding: "4px 8px",
                        background: "#28a745",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "3px",
                        fontSize: "11px",
                      }}
                    >
                      Check-in
                    </button>
                    <button
                      onClick={() => handleBookingAction(b.id, "cancel")}
                      style={{
                        margin: "2px",
                        padding: "4px 8px",
                        background: "#dc3545",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "3px",
                        fontSize: "11px",
                      }}
                    >
                      Huy
                    </button>
                  </>
                )}
                {b.status === "CHECKED_IN" && (
                  <button
                    onClick={() => handleBookingAction(b.id, "checkout")}
                    style={{
                      margin: "2px",
                      padding: "4px 8px",
                      background: "#6c757d",
                      color: "white",
                      border: "none",
                      cursor: "pointer",
                      borderRadius: "3px",
                      fontSize: "11px",
                    }}
                  >
                    Check-out
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings.length === 0 && (
        <p style={{ color: "#999", textAlign: "center" }}>
          Chua co booking nao.
        </p>
      )}
    </div>
  );
}
