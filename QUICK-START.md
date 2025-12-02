# 🚀 Quick Start Guide

## Prerequisites Checklist

- [ ] Node.js installed (v16+)
- [ ] MongoDB installed and running
- [ ] npm or yarn available

## 🎯 Quick Setup (5 minutes)

### Option 1: Automated Setup (Recommended)

```powershell
cd c:\library-management-system
.\setup.ps1
```

This script will:

1. Install all backend dependencies
2. Install all frontend dependencies
3. Seed the database with default users

### Option 2: Manual Setup

**Step 1: Install Backend**

```powershell
cd c:\library-management-system\backend
npm install
node seed.js
```

**Step 2: Install Frontend**

```powershell
cd c:\library-management-system\frontend
npm install
```

## 🏃 Running the Application

### Method 1: Using Start Scripts

Open two PowerShell terminals:

**Terminal 1 - Backend:**

```powershell
cd c:\library-management-system
.\start-backend.ps1
```

**Terminal 2 - Frontend:**

```powershell
cd c:\library-management-system
.\start-frontend.ps1
```

### Method 2: Manual Start

**Terminal 1 - Backend:**

```powershell
cd c:\library-management-system\backend
npm run dev
```

**Terminal 2 - Frontend:**

```powershell
cd c:\library-management-system\frontend
npm run dev
```

## 🌐 Access the Application

1. Open your browser
2. Navigate to: `http://localhost:3000`
3. Login with default credentials:
   - **Admin**: `username: adm` | `password: adm`
   - **User**: `username: user` | `password: user`

## ✅ Verification Checklist

After starting both servers, verify:

- [ ] Backend running on `http://localhost:5000`
- [ ] Frontend running on `http://localhost:3000`
- [ ] MongoDB connection successful (check backend terminal)
- [ ] Can access login page
- [ ] Can login with default credentials
- [ ] Dashboard loads with statistics

## 🎭 Testing Features

### As Admin (username: adm, password: adm)

1. **Maintenance Module**

   - Add a new member
   - Add a book/movie
   - Create a new user

2. **Transactions**

   - Issue a book to a member
   - Return a book
   - Check availability

3. **Reports**
   - View all reports
   - Check dashboard statistics

### As User (username: user, password: user)

1. **Transactions** (Same as admin)
2. **Reports** (Same as admin)
3. **Maintenance** - Should NOT be accessible

## 🐛 Troubleshooting

### Backend won't start

- Ensure MongoDB is running: `mongod`
- Check if port 5000 is available
- Verify `.env` file exists in backend folder

### Frontend won't start

- Check if port 3000 is available
- Clear node_modules and reinstall: `rm -r node_modules; npm install`

### Database connection error

- Start MongoDB: `mongod`
- Verify MongoDB is running on `localhost:27017`
- Check `MONGODB_URI` in backend `.env` file

### Login not working

- Run seed script: `node backend/seed.js`
- Check backend logs for errors
- Verify backend is running

## 📊 Test Data Scenarios

### Create a Complete Transaction Flow

1. **Create a Member** (Admin only)

   - Name: John Doe
   - Contact: 9876543210
   - Aadhar: 123456789012
   - Duration: 1 year

2. **Add a Book** (Admin only)

   - Name: The Great Gatsby
   - Author: F. Scott Fitzgerald
   - Type: Book
   - Cost: 500
   - Quantity: 5

3. **Issue the Book**

   - Select the member
   - Select the book
   - Issue date: Today
   - Return date: Auto-populated (+15 days)

4. **Check Reports**

   - View Active Issues
   - View Books Report

5. **Return the Book** (test on-time)

   - Select the transaction
   - Return date: Within 15 days
   - No fine should apply

6. **Test Late Return** (create new issue)
   - Issue another book
   - Set return date in the past (you'll need to manually edit scheduled date)
   - Return late
   - Fine should calculate (₹10/day)
   - Must check "Fine Paid" to complete

## 🔧 Development Tips

### Backend Development

```powershell
cd backend
npm run dev  # Auto-restarts on file changes
```

### Frontend Development

```powershell
cd frontend
npm run dev  # Hot reload enabled
```

### Database Management

```powershell
# Connect to MongoDB
mongosh

# Use the database
use library_management

# View collections
show collections

# View users
db.users.find().pretty()

# Clear all data (careful!)
db.dropDatabase()

# Re-seed after clearing
node backend/seed.js
```

## 📱 Mobile/Responsive Testing

The application is fully responsive. Test on:

- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)

Use browser DevTools to toggle device emulation.

## 🎓 Learning the Codebase

### Key Files to Understand

**Backend:**

- `server.js` - Entry point
- `models/*.model.js` - Database schemas
- `routes/*.routes.js` - API endpoints
- `middleware/auth.middleware.js` - JWT authentication

**Frontend:**

- `App.jsx` - Routing configuration
- `context/AuthContext.jsx` - Authentication state
- `services/api.js` - API client
- `pages/**/*.jsx` - Feature pages

## 💡 Next Steps

1. **Customize the Design**: Modify Tailwind classes
2. **Add Features**: Extend the models and routes
3. **Deploy**: Use services like Heroku, Vercel, MongoDB Atlas
4. **Testing**: Add unit and integration tests

---

**Need Help?** Check the main README.md for detailed documentation.
