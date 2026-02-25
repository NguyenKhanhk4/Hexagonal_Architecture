import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

interface Room {
  roomNumber: string;
  type: string;
  pricePerNight: number;
  status: string;
  description?: string;
}

const roomStatusColor: Record<string, string> = {
  AVAILABLE: "#28a745",
  OCCUPIED: "#dc3545",
  MAINTENANCE: "#ffc107",
};

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [newRoom, setNewRoom] = useState({
    roomNumber: "",
    type: "SINGLE",
    pricePerNight: 500000,
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms`);
      setRooms(res.data.data || []);
    } catch {
      /* ignore */
    }
  };

  const handleAddRoom = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/rooms`, newRoom);
      setMessage(`Them phong ${newRoom.roomNumber} thanh cong!`);
      setNewRoom({
        roomNumber: "",
        type: "SINGLE",
        pricePerNight: 500000,
        description: "",
      });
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
      <h2>Quan Ly Phong</h2>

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
        <h3>Them Phong Moi</h3>
        <label>So phong:</label>
        <br />
        <input
          type="text"
          value={newRoom.roomNumber}
          onChange={(e) =>
            setNewRoom({ ...newRoom, roomNumber: e.target.value })
          }
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>Loai phong:</label>
        <br />
        <select
          value={newRoom.type}
          onChange={(e) => setNewRoom({ ...newRoom, type: e.target.value })}
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        >
          <option value="SINGLE">SINGLE</option>
          <option value="DOUBLE">DOUBLE</option>
          <option value="SUITE">SUITE</option>
          <option value="DELUXE">DELUXE</option>
        </select>
        <label>Gia/dem (VND):</label>
        <br />
        <input
          type="number"
          value={newRoom.pricePerNight}
          onChange={(e) =>
            setNewRoom({ ...newRoom, pricePerNight: Number(e.target.value) })
          }
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <label>Mo ta:</label>
        <br />
        <input
          type="text"
          value={newRoom.description}
          onChange={(e) =>
            setNewRoom({ ...newRoom, description: e.target.value })
          }
          style={{ width: "100%", padding: "6px", marginBottom: "8px" }}
        />
        <button
          onClick={handleAddRoom}
          disabled={loading || !newRoom.roomNumber}
          style={{
            width: "100%",
            padding: "10px",
            background: "#007bff",
            color: "white",
            border: "none",
            cursor: "pointer",
            borderRadius: "4px",
          }}
        >
          {loading ? "Dang xu ly..." : "THEM PHONG"}
        </button>
      </div>

      <h3>Danh Sach Phong ({rooms.length})</h3>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {rooms.map((r) => (
          <div
            key={r.roomNumber}
            style={{
              border: "1px solid #ddd",
              padding: "12px",
              borderRadius: "8px",
              minWidth: "180px",
              background: "#fafafa",
            }}
          >
            <strong>Phong {r.roomNumber}</strong>
            <br />
            <span>Loai: {r.type}</span>
            <br />
            <span>Gia: {r.pricePerNight.toLocaleString()} VND</span>
            <br />
            <span
              style={{
                color: roomStatusColor[r.status] || "#000",
                fontWeight: "bold",
              }}
            >
              {r.status}
            </span>
            {r.description && (
              <>
                <br />
                <small>{r.description}</small>
              </>
            )}
          </div>
        ))}
        {rooms.length === 0 && (
          <p style={{ color: "#999" }}>
            Chua co phong nao. Hay them phong truoc!
          </p>
        )}
      </div>
    </div>
  );
}
