# Database Explanation

## 🔍 Current Database Status

### **You are NOT using any database!** ✅

The application is currently using **in-memory storage** (JavaScript objects in RAM). This means:

- ✅ **No database setup needed**
- ✅ **No MySQL installation required**
- ✅ **No database configuration needed**
- ✅ **Works immediately when you start the server**

## 📁 Database Files Explained

### 1. `server/src/config/db.js`
```javascript
const sequelize = new Sequelize("bms", "root", "password", {
  host: "localhost",
  dialect: "mysql",
  logging: false
});
```

**Status:** ⚠️ **NOT USED** - This file exists but is **NOT imported or used** anywhere in the active code.

**What it was for:** Originally, the app was designed to use MySQL database, but we switched to in-memory storage to make it easier to run.

### 2. `server/src/models/Seat.js` and `Show.js`
**Status:** ⚠️ **NOT USED** - These model files exist but are **NOT imported** in `app.js` or used in the controller.

**What they were for:** These were Sequelize models for database tables, but since we're using in-memory storage, they're not needed.

### 3. `server/src/controllers/seatController.js`
**Status:** ✅ **ACTIVELY USED** - This is where the actual storage happens!

```javascript
// In-memory storage (no database needed)
let shows = {}; // { showId: { id, seats: [] } }
let seats = {}; // { showId: { seatId: seatData } }
```

**How it works:**
- Data is stored in JavaScript objects (`shows` and `seats`)
- When server restarts, all data is lost (this is normal for in-memory storage)
- Perfect for testing and development!

## 🎯 Summary

| Component | Status | Purpose |
|-----------|--------|---------|
| `db.js` | ❌ Not Used | Old MySQL config (can be deleted) |
| `models/Seat.js` | ❌ Not Used | Old database model (can be deleted) |
| `models/Show.js` | ❌ Not Used | Old database model (can be deleted) |
| `controllers/seatController.js` | ✅ **USED** | In-memory storage (active) |

## 💡 Why In-Memory Storage?

**Advantages:**
- ✅ No setup required - works immediately
- ✅ No database installation needed
- ✅ Perfect for testing and demos
- ✅ Fast and simple

**Disadvantages:**
- ⚠️ Data is lost when server restarts
- ⚠️ Not suitable for production (data doesn't persist)

## 🔄 If You Want to Use MySQL Later

If you want to switch to MySQL database in the future:

1. Install MySQL on your computer
2. Create a database named `bms`
3. Update `db.js` with your MySQL credentials
4. Import `db.js` in `app.js`
5. Use the model files instead of in-memory storage

But for now, **you don't need to do anything** - the app works perfectly without a database!

---

**Current Status: No database required, everything works in memory!** 🎉

