# Book My Show - Seat Booking Application

A real-time seat booking application with Socket.IO for live updates and concurrency protection.

## Features

- ✅ Real-time seat updates using Socket.IO
- ✅ Countdown timer for seat holds (2 minutes)
- ✅ Concurrency protection (prevents double booking)
- ✅ Modern, responsive UI
- ✅ Automatic cleanup of expired holds

## Prerequisites

- Node.js (v14 or higher)
- MySQL database
- npm or yarn

## Setup Instructions

### 1. Database Configuration

Update the database credentials in `server/src/config/db.js`:

```javascript
const sequelize = new Sequelize("bms", "root", "your_password", {
  host: "localhost",
  dialect: "mysql",
  logging: false
});
```

**Important:** Make sure MySQL is running and the database `bms` exists, or create it:

```sql
CREATE DATABASE bms;
```

### 2. Install Dependencies

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd client
npm install
```

## Running the Application

### Option 1: Run Manually

**Terminal 1 - Start Server:**
```bash
cd server
npm start
```

The server will run on `http://localhost:5000`

**Terminal 2 - Start Client:**
```bash
cd client
npm run dev
```

The client will run on `http://localhost:5173`

### Option 2: Using the Start Scripts

**Windows (PowerShell):**
```powershell
# Start server
cd server; npm start

# In another terminal, start client
cd client; npm run dev
```

## Testing Concurrent Bookings

1. Open two browser windows side-by-side
2. In both windows:
   - Click "Seed Show + 30 Seats"
   - Enter different names (e.g., "Jason" and "Shivani")
   - Select the same seat (e.g., "A3")
3. In the first window, click "Checkout (Hold Seat)"
4. In the second window, try to hold the same seat
5. The second user should see: "Seat is currently held by someone else"
6. Watch the countdown timer in the first window
7. All updates appear in real-time in both windows!

## API Endpoints

- `GET /api/seed` - Create a new show with 30 seats
- `GET /api/seats?showId=<id>` - Get all seats for a show
- `GET /api/seat?showId=<id>&seatId=<id>` - Get single seat snapshot
- `POST /api/hold` - Hold a seat (body: {showId, seatId, name})
- `POST /api/confirm` - Confirm booking (body: {showId, seatId, name, holdId})
- `POST /api/cancel` - Cancel hold (body: {showId, seatId, holdId})

## Socket.IO Events

**Client → Server:**
- `join-show` - Join a show room for real-time updates

**Server → Client:**
- `seat-updated` - Emitted when a seat status changes
- `seats-refresh` - Emitted when seats need to be refreshed

## Troubleshooting

### Error: Cannot connect to database
- Make sure MySQL is running
- Check database credentials in `server/src/config/db.js`
- Ensure the database `bms` exists

### Error: Port already in use
- Change the port in `server/src/index.js` (default: 5000)
- Update the API URL in `client/src/App.jsx` if you change the port

### Socket.IO connection issues
- Make sure both server and client are running
- Check CORS settings in `server/src/index.js`
- Verify the client URL matches the server CORS origin

## Project Structure

```
BookMyShow/
├── client/          # React frontend
│   ├── src/
│   │   ├── App.jsx  # Main component
│   │   └── App.css  # Styles
│   └── package.json
├── server/          # Express backend
│   ├── src/
│   │   ├── controllers/  # Business logic
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   └── config/       # Database config
│   └── package.json
└── README.md
```

## Technologies Used

- **Frontend:** React, Socket.IO Client, Axios
- **Backend:** Node.js, Express, Socket.IO, Sequelize
- **Database:** MySQL

