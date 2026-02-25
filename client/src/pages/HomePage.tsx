import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

export default function HomePage() {
  const [roomCount, setRoomCount] = useState(0);
  const [availableCount, setAvailableCount] = useState(0);
  const [bookingCount, setBookingCount] = useState(0);

  useEffect(() => {
    axios
      .get(`${API_URL}/rooms`)
      .then((res) => {
        const rooms = res.data.data || [];
        setRoomCount(rooms.length);
        setAvailableCount(
          rooms.filter((r: { status: string }) => r.status === "AVAILABLE")
            .length,
        );
      })
      .catch(() => {});

    axios
      .get(`${API_URL}/bookings`)
      .then((res) => {
        setBookingCount((res.data.data || []).length);
      })
      .catch(() => {});
  }, []);

  const cardStyle: React.CSSProperties = {
    flex: "1",
    minWidth: "200px",
    padding: "30px 20px",
    borderRadius: "10px",
    color: "white",
    textAlign: "center",
  };

  return (
    <div>
      <h2>Dashboard</h2>

      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          marginBottom: "40px",
        }}
      >
        <div style={{ ...cardStyle, background: "#007bff" }}>
          <h1 style={{ margin: 0, fontSize: "48px" }}>{roomCount}</h1>
          <p style={{ margin: "5px 0 0" }}>Tong So Phong</p>
        </div>
        <div style={{ ...cardStyle, background: "#28a745" }}>
          <h1 style={{ margin: 0, fontSize: "48px" }}>{availableCount}</h1>
          <p style={{ margin: "5px 0 0" }}>Phong Trong</p>
        </div>
        <div style={{ ...cardStyle, background: "#17a2b8" }}>
          <h1 style={{ margin: 0, fontSize: "48px" }}>{bookingCount}</h1>
          <p style={{ margin: "5px 0 0" }}>Tong Booking</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Link
          to="/rooms"
          style={{
            display: "block",
            flex: "1",
            minWidth: "250px",
            padding: "25px",
            border: "2px solid #007bff",
            borderRadius: "10px",
            textDecoration: "none",
            color: "#007bff",
            textAlign: "center",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          Quan Ly Phong &rarr;
        </Link>
        <Link
          to="/bookings"
          style={{
            display: "block",
            flex: "1",
            minWidth: "250px",
            padding: "25px",
            border: "2px solid #28a745",
            borderRadius: "10px",
            textDecoration: "none",
            color: "#28a745",
            textAlign: "center",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          Dat Phong & Booking &rarr;
        </Link>
      </div>
    </div>
  );
}
