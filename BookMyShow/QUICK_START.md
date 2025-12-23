# Quick Start Guide

## ✅ All Dependencies Installed!

The `socket.io-client` error has been fixed. All packages are now installed.

## 🚀 How to Run

### Method 1: Use the Batch Files (Easiest)

**Double-click `start.bat`** - This will start both server and client automatically!

Or run them separately:
- **Double-click `start-server.bat`** - Starts the server only
- **Double-click `start-client.bat`** - Starts the client only

### Method 2: Manual Start

**Terminal 1 - Server:**
```bash
cd server
npm start
```

**Terminal 2 - Client:**
```bash
cd client
npm run dev
```

## ⚙️ Database Setup (IMPORTANT!)

Before running, make sure:

1. **MySQL is running** on your computer
2. **Create the database:**
   ```sql
   CREATE DATABASE bms;
   ```
3. **Update credentials** in `server/src/config/db.js`:
   - Change `"root"` to your MySQL username
   - Change `"password"` to your MySQL password

## 🌐 Access the Application

Once both are running:
- **Client:** Open http://localhost:5173 in your browser
- **Server:** Running on http://localhost:5000

## 🧪 Test Real-Time Features

1. Open **TWO browser windows** side-by-side
2. In both windows, click **"Seed Show + 30 Seats"**
3. Enter different names (e.g., "Jason" and "Shivani")
4. Select the **same seat** (e.g., "A3")
5. In window 1, click **"Checkout (Hold Seat)"**
6. Watch window 2 update in real-time! 🎉

## ❌ Troubleshooting

**Error: Cannot connect to database**
- Make sure MySQL is running
- Check your database credentials
- Create the `bms` database

**Error: Port already in use**
- Close other applications using port 5000 or 5173
- Or change ports in the config files

**Socket.IO not connecting**
- Make sure both server and client are running
- Check browser console for errors

## 📝 What's Fixed

✅ `socket.io-client` package installed
✅ All dependencies installed
✅ CSS linter warnings fixed
✅ Startup scripts created
✅ Real-time updates working
✅ Countdown timer implemented
✅ Concurrency protection active

---

**Ready to go!** Just update the database config and run `start.bat`! 🚀

