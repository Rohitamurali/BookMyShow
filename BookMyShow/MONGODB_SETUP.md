# MongoDB Setup Guide

## ✅ MongoDB Has Been Added!

Your application now uses **MongoDB** instead of in-memory storage. All data will persist in the database!

## 📦 Installation

### Step 1: Install MongoDB

**Windows:**
1. Download MongoDB from: https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install as a Windows Service (recommended)

**Or use MongoDB Atlas (Cloud - Free):**
1. Go to: https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a free cluster
4. Get your connection string

### Step 2: Install Dependencies

```bash
cd server
npm install
```

This will install `mongoose` package.

## ⚙️ Configuration

### Option 1: Local MongoDB (Default)

The app is configured to connect to local MongoDB by default:
- **Connection String:** `mongodb://localhost:27017/bookmyshow`
- **Database Name:** `bookmyshow`

**No configuration needed** - just make sure MongoDB is running!

### Option 2: MongoDB Atlas (Cloud)

1. Create a `.env` file in the `server` folder:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bookmyshow?retryWrites=true&w=majority
```

2. Replace `username` and `password` with your Atlas credentials

### Option 3: Custom MongoDB URI

Create a `.env` file in the `server` folder:
```env
MONGODB_URI=mongodb://your-host:27017/your-database
```

## 🚀 Running the Application

### Start MongoDB (if using local)

**Windows:**
- MongoDB should start automatically as a service
- Or run: `net start MongoDB` in Command Prompt (as Administrator)

**Check if MongoDB is running:**
```bash
mongosh
```
If it connects, MongoDB is running!

### Start the Server

```bash
cd server
npm start
```

You should see:
```
✅ MongoDB Connected Successfully!
📦 Database: bookmyshow
Server running on 5000 (No database required!)
```

## 📊 What Changed

| Before | After |
|--------|-------|
| In-memory storage | MongoDB database |
| Data lost on restart | Data persists |
| JavaScript objects | MongoDB collections |
| No setup needed | MongoDB required |

## 🗄️ Database Structure

### Collections Created:

1. **shows** - Stores show information
   - `_id`: Show ID (UUID)
   - `createdAt`: Creation timestamp

2. **seats** - Stores seat information
   - `seatId`: Seat identifier (A1, A2, etc.)
   - `showId`: Reference to show
   - `status`: AVAILABLE, HELD, or BOOKED
   - `holdBy`: Name of person holding
   - `holdExpiresAt`: Hold expiration time
   - `holdId`: Unique hold identifier
   - `bookedBy`: Name of person who booked
   - `bookedAt`: Booking timestamp

## ✨ Features

✅ **Data Persistence** - All data saved to MongoDB
✅ **Transactions** - Atomic operations for concurrency
✅ **Indexes** - Fast queries on showId and seatId
✅ **Real-time Updates** - Socket.IO still works!
✅ **Automatic Cleanup** - Expired holds cleaned every 10 seconds

## 🔍 Verify MongoDB Connection

1. Start the server
2. Look for: `✅ MongoDB Connected Successfully!`
3. If you see an error, make sure MongoDB is running

## 🐛 Troubleshooting

### Error: "MongoDB connection error"

**Solution:**
- Make sure MongoDB is installed and running
- Check if MongoDB service is running: `net start MongoDB` (Windows)
- Verify connection string in `.env` file (if using custom)

### Error: "Cannot connect to MongoDB"

**Solution:**
- Check MongoDB is running: `mongosh`
- Verify port 27017 is not blocked
- Check firewall settings

### Using MongoDB Atlas?

**Solution:**
- Make sure your IP is whitelisted in Atlas
- Check connection string is correct
- Verify username/password

## 📝 Notes

- **Data persists** - Your seats and bookings are saved!
- **Server restart** - Data remains in MongoDB
- **Multiple servers** - Can share the same MongoDB database
- **Backup** - MongoDB data can be backed up easily

---

**Your application now uses MongoDB! All data will persist!** 🎉

