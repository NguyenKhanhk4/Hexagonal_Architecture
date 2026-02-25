import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RoomsPage from "./pages/RoomsPage";
import BookingsPage from "./pages/BookingsPage";

const navLinkStyle = ({
  isActive,
}: {
  isActive: boolean;
}): React.CSSProperties => ({
  padding: "10px 20px",
  color: isActive ? "#fff" : "#ccc",
  textDecoration: "none",
  fontWeight: isActive ? "bold" : "normal",
  borderBottom: isActive ? "3px solid #fff" : "3px solid transparent",
});

function App() {
  return (
    <BrowserRouter>
      <nav
        style={{
          background: "#343a40",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: "5px",
        }}
      >
        <span
          style={{
            color: "#fff",
            fontWeight: "bold",
            fontSize: "18px",
            marginRight: "30px",
            padding: "10px 0",
          }}
        >
          Hotel Booking
        </span>
        <NavLink to="/" end style={navLinkStyle}>
          Trang Chu
        </NavLink>
        <NavLink to="/rooms" style={navLinkStyle}>
          Phong
        </NavLink>
        <NavLink to="/bookings" style={navLinkStyle}>
          Booking
        </NavLink>
      </nav>

      <div
        style={{ maxWidth: "1000px", margin: "20px auto", padding: "0 20px" }}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
