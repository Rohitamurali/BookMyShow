import { useState, useEffect, useRef } from "react";
import axios from "axios";
import io from "socket.io-client";
import "./App.css";
export default function App() {
  const [showId, setShowId] = useState("");
  const [seat, setSeat] = useState("A1");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState(""); // "success", "error", "info"
  const [seats, setSeats] = useState([]);
  const [selectedSeatData, setSelectedSeatData] = useState(null);
  const [bookingId, setBookingId] = useState("");
  const [heldBy, setHeldBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [canConfirm, setCanConfirm] = useState(false);
  const [canCancel, setCanCancel] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const socketRef = useRef(null);
  useEffect(() => {
    socketRef.current = io("http://localhost:5000");

    socketRef.current.on("connect", () => {
      console.log("Connected to server");
      if (showId) {
        socketRef.current.emit("join-show", showId);
      }
    });
    socketRef.current.on("seat-updated", (data) => {
      if (data.seat) {// Update the specific seat in the seats array
        setSeats((prevSeats) => {
          const updated = prevSeats.map((s) =>
            s.seatId === data.seat.seatId ? data.seat : s
          );
          return updated;
        });// Update selected seat data if it's the current seat
        if (data.seat.seatId === seat) {
          setSelectedSeatData(data.seat); // If this seat was held by current user, update booking info
          if (data.seat.status === "HELD" && data.seat.holdBy === name) {
            setBookingId(data.seat.holdId);
            setHeldBy(data.seat.holdBy);
            setCanConfirm(true);
            setCanCancel(true);
            if (data.seat.holdExpiresAt) {
              const expiresAt = new Date(data.seat.holdExpiresAt);
              const now = new Date();
              const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
              setTimeRemaining(diff);
            }
          } else if (data.seat.status === "AVAILABLE") {
            setBookingId("");
            setHeldBy("");
            setCanConfirm(false);
            setCanCancel(false);
            setTimeRemaining(null);
          }
        }
      }
    });
    socketRef.current.on("seats-refresh", (data) => {
      if (data.showId === showId) {
        refreshSeats();
      }
    });
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);// Join show room when showId changes and refresh seats
  useEffect(() => {
    if (socketRef.current && showId && showId.trim()) {
      socketRef.current.emit("join-show", showId);
      // Refresh seats when joining a show
      if (showId.trim()) {
        refreshSeats();
      }
    }
  }, [showId]);// Countdown timer for hold expiration
  useEffect(() => {
    let interval = null;
    if (timeRemaining !== null && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setCanConfirm(false);
            setCanCancel(false);
            setBookingId("");
            setHeldBy("");
            refreshSeats();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timeRemaining === 0) {
      setTimeRemaining(null);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timeRemaining]);// Fetch selected seat data when seat changes or showId changes
  useEffect(() => {
    if (showId && seat) {
      fetchSeatData();
    }
  }, [showId, seat]);
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
  const seed = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/seed");
      const newShowId = res.data.showId;
      setShowId(newShowId);
      setStatus(`✅ Seeded! Copy this ShowId and paste in other browsers: ${newShowId}`);
      setStatusType("success");
      setBookingId("");
      setHeldBy("");
      setCanConfirm(false);
      setCanCancel(false);
      setTimeRemaining(null);
      setTimeout(() => {
        refreshSeats();
      }, 500);
    } catch (error) {
      setStatus("Error seeding show");
      setStatusType("error");
    } finally {
      setLoading(false);
    }
  };
  const refreshSeats = async () => {
    if (!showId || !showId.trim()) {
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5000/api/seats?showId=${showId.trim()}`);
      setSeats(res.data || []);
      fetchSeatData();
    } catch (error) {
      console.error("Error refreshing seats:", error);
      if (showId.trim()) {
        setStatus("Error refreshing seats. Make sure ShowId is correct.");
        setStatusType("error");
      }
    }
  };
  const fetchSeatData = async () => {
    if (!showId || !showId.trim() || !seat) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/seat?showId=${showId.trim()}&seatId=${seat}`);
      const seatData = res.data;
      setSelectedSeatData(seatData); // Update booking info if this seat is held by current user
      if (seatData.status === "HELD" && seatData.holdBy === name && seatData.holdId) {
        setBookingId(seatData.holdId);
        setHeldBy(seatData.holdBy);
        setCanConfirm(true);
        setCanCancel(true);
        if (seatData.holdExpiresAt) {
          const expiresAt = new Date(seatData.holdExpiresAt);
          const now = new Date();
          const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
          setTimeRemaining(diff);
        }
      } else {
        setBookingId("");
        setHeldBy("");
        setCanConfirm(false);
        setCanCancel(false);
        setTimeRemaining(null);
      }
    } catch (error) {
      setSelectedSeatData(null);
    }
  };
  const hold = async () => {
    if (!name.trim()) {
      setStatus("Please enter your name");
      setStatusType("error");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/hold", {
        showId,
        seatId: seat,
        name: name.trim(),
      });
      if (res.data.success) {
        setStatus(res.data.message);
        setStatusType("success");
        setBookingId(res.data.bookingId);
        setHeldBy(res.data.heldBy);
        setCanConfirm(true);
        setCanCancel(true);// Set timer for 1 minute (60 seconds)
        setTimeRemaining(60);
      } else {
        setStatus(res.data.message);
        setStatusType("error");
        setBookingId(res.data.bookingId || "");
        setHeldBy(res.data.heldBy || "");
        setCanConfirm(false);
        setCanCancel(false);
        setTimeRemaining(null);
      }
      refreshSeats();
    } catch (error) {
      setStatus("Error holding seat");
      setStatusType("error");
      setCanConfirm(false);
      setCanCancel(false);
      setTimeRemaining(null);
    } finally {
      setLoading(false);
    }
  };
  const confirm = async () => {
    if (!bookingId) {
      setStatus("No active hold to confirm");
      setStatusType("error");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/confirm", {
        showId,
        seatId: seat,
        name: name.trim(),
        holdId: bookingId,
      });
      if (res.data.success) {
        setStatus("CONFIRMED - Seat booked.");
        setStatusType("success");
        setCanConfirm(false);
        setCanCancel(false);
        setTimeRemaining(null);
      } else {
        setStatus(res.data.message);
        setStatusType("error");
      }
      refreshSeats();
    } catch (error) {
      setStatus("Error confirming booking");
      setStatusType("error");
    } finally {
      setLoading(false);
    }
  };
  const cancel = async () => {
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/api/cancel", {
        showId,
        seatId: seat,
        holdId: bookingId,
      });
      setStatus("Hold cancelled");
      setStatusType("info");
      setBookingId("");
      setHeldBy("");
      setCanConfirm(false);
      setCanCancel(false);
      setTimeRemaining(null);
      refreshSeats();
    } catch (error) {
      setStatus("Error cancelling hold");
      setStatusType("error");
    } finally {
      setLoading(false);
    }
  };
  const getSeatStatusColor = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "#d4edda";
      case "HELD":
        return "#fff3cd";
      case "BOOKED":
        return "#f8d7da";
      default:
        return "#e9ecef";
    }
  };
  const getSeatStatusTextColor = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "#155724";
      case "HELD":
        return "#856404";
      case "BOOKED":
        return "#721c24";
      default:
        return "#495057";
    }
  };
  return (
    <div className="app-container">
      <div className="app-header">
        <h1 className="app-title">Book My Show</h1>
        <p className="app-subtitle">Reserve your seats with confidence</p>
      </div>
      <div className="main-content">
        <div className="control-panel">
          <div className="action-buttons">
            <button 
              className="btn btn-primary" 
              onClick={seed}
              disabled={loading}>
              Seed Show + 30 Seats
            </button><button 
              className="btn btn-secondary" 
              onClick={refreshSeats}
              disabled={loading || !showId}>
              Refresh Seats
            </button>
          </div>
          <div className="input-group">
            <label>ShowId:</label>
            <div style={{ display: "flex", gap: "10px" }}>
              <input
                type="text"
                value={showId}
                onChange={(e) => setShowId(e.target.value)}
                placeholder="Seed to auto-fill or paste ShowId"
                className="input-field"
                style={{ flex: 1 }}/>
              {showId && (
                <button
                  className="btn btn-secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(showId);
                      setStatus("✅ ShowId copied! Paste it in other browsers.");
                      setStatusType("success");
                      setTimeout(() => {
                        setStatus("");
                        setStatusType("");
                      }, 3000);
                    } catch (err) {
                      setStatus("Could not copy to clipboard");
                      setStatusType("error");
                    }
                  }}
                  style={{ padding: "12px 15px", whiteSpace: "nowrap" }}
                  title="Copy ShowId to share with other browsers">
                  📋 Copy
                </button>
              )}
            </div>
            <small style={{ color: "#666", fontSize: "0.85rem", marginTop: "5px", display: "block" }}>
              💡 Paste the same ShowId in all browsers to share the same show
            </small>
          </div>
          <div className="input-group">
            <label>Seat:</label>
            <select
              value={seat}
              onChange={(e) => {
                setSeat(e.target.value);
                setStatus("");
                setBookingId("");
                setHeldBy("");
                setCanConfirm(false);
                setCanCancel(false);
                setTimeRemaining(null);
              }}
              className="select-field">
              {[...Array(30)].map((_, i) => (
                <option key={i}>{`A${i + 1}`}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="input-field"/>
          </div>
          <div className="action-buttons-group">
            <button
              className="btn btn-success"
              onClick={hold}
              disabled={loading || !showId || !name.trim()}>
              Checkout (Hold Seat)
            </button>
            <button
              className="btn btn-warning"
              onClick={confirm}
              disabled={loading || !canConfirm}>
              Confirm (mock payment)
            </button><button
              className="btn btn-danger"
              onClick={cancel}
              disabled={loading || !canCancel}>
              Cancel Hold
            </button>
          </div>
          <div className="status-section">
            <div className={`status-message status-${statusType}`}>
              {status && (
                <>
                  {statusType === "success" && <span className="status-icon">✓</span>}
                  {statusType === "error" && <span className="status-icon">✗</span>}
                  <span>Status: {status}</span>
                </>
              )}
              {!status && <span>Status: —</span>}
            </div>
            {timeRemaining !== null && timeRemaining > 0 && (
              <div className="timer-display">
                <span className="timer-label">Time Remaining:</span>
                <span className="timer-value">{formatTime(timeRemaining)}</span>
              </div>
            )}
            {bookingId && (
              <div className="booking-info">
                <div>bookingId: {bookingId}</div>
                {heldBy && <div>held by: {heldBy}</div>}
              </div>
            )}
          </div>
        </div>
        <div className="seat-info-panel">
          <div className="seat-snapshot">
            <h2>Seat Snapshot</h2>
            {selectedSeatData ? (
              <div className="json-display">
                <pre>{JSON.stringify(selectedSeatData, null, 2)}</pre>
              </div>
            ) : (
              <div className="empty-state">
                No seat data yet. Click Refresh Seats.
              </div>
            )}
          </div>
          <div className="all-seats">
            <h2>All Seats</h2>
            {seats.length > 0 ? (
              <div className="seats-grid">
                {seats.map((s) => (
                  <div
                    key={s.id}
                    className={`seat-card ${s.seatId === seat ? "selected" : ""}`}
                    style={{
                      backgroundColor: getSeatStatusColor(s.status),
                      color: getSeatStatusTextColor(s.status),
                    }}
                    onClick={() => {
                      setSeat(s.seatId);
                      setStatus("");
                      setBookingId("");
                      setHeldBy("");
                      setCanConfirm(false);
                      setCanCancel(false);
                      setTimeRemaining(null);
                    }}>
                    <div className="seat-id">{s.seatId}</div>
                    <div className="seat-status">{s.status}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                No seats available. Seed a show first.
      </div>
    )}
          </div>
        </div>
   </div>
  </div>
 );
}
