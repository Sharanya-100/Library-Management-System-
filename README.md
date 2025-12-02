# Enterprise Library Management System (LMS)

A full-stack Library Management System built with React.js, Node.js, Express.js, and MongoDB. This enterprise-grade application provides comprehensive management of books, movies, members, and transactions with role-based access control.

## 🚀 Features

### Authentication & Authorization

- **JWT-based authentication** with secure password hashing
- **Role-based access control** (Admin and User roles)
- Auto-logout on token expiration
- Default credentials:
  - Admin: `username: adm` | `password: adm`
  - User: `username: user` | `password: user`

### Maintenance Module (Admin Only)

- **Member Management**: Add, update, and manage library memberships
  - Auto-calculated end dates based on membership duration (6 months, 1 year, 2 years)
  - Member status tracking (active/expired/cancelled)
- **Product Management**: Manage books and movies
  - Track availability, quantity, and status
  - Auto-generated serial numbers
- **User Management**: Create and manage system users

### Transactions Module

- **Check Availability**: Search for books/movies and check availability status
- **Issue Books/Movies**:
  - Issue date defaults to today (cannot be in the past)
  - Return date auto-populates to +15 days from issue date
  - Maximum loan period: 15 days
- **Return Books/Movies**:
  - Automatic fine calculation (₹10 per day for late returns)
  - Fine payment must be confirmed before completing return

### Reports Module

- Master list of Books
- Master list of Movies
- Active Memberships
- Active Issues (currently issued items)
- Overdue Returns (with calculated fines)
- Dashboard statistics

## 🛠️ Tech Stack

### Frontend

- React.js (Vite)
- Tailwind CSS
- React Router DOM v6
- Axios
- React Hook Form + Zod (validation)
- Lucide React (icons)

### Backend

- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (authentication)
- bcryptjs (password hashing)

## 📦 Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or connection string)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:

```powershell
cd backend
```

2. Install dependencies:

```powershell
npm install
```

3. Configure environment variables (`.env` file is already created):

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=24h
NODE_ENV=development
```

4. Seed the database with default users:

```powershell
node seed.js
```

5. Start the backend server:

```powershell
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:

```powershell
cd frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start the development server:

```powershell
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🎯 Usage

1. **Start MongoDB** (if running locally):

```powershell
mongod
```

2. **Start Backend** (in backend directory):

```powershell
npm run dev
```

3. **Start Frontend** (in frontend directory):

```powershell
npm run dev
```

4. **Access the application**:
   - Open browser and go to `http://localhost:3000`
   - Login with default credentials

## 📱 User Roles & Access

### Admin Role

- **Access**: Full access to all modules
- **Modules**: Maintenance, Transactions, Reports
- **Permissions**: Create, Read, Update, Delete all resources

### User Role

- **Access**: Limited access
- **Modules**: Transactions, Reports (Read-only)
- **Restrictions**: Cannot access Maintenance module

## 🔑 Default Credentials

| Role  | Username | Password |
| ----- | -------- | -------- |
| Admin | adm      | adm      |
| User  | user     | user     |

## 📋 Business Rules

### Membership Management

- Memberships have three duration options: 6 months, 1 year, 2 years
- End date is auto-calculated based on selected duration
- Status automatically updates based on current date vs. end date

### Product Management

- Each product gets an auto-generated serial number
- Availability is tracked separately from total quantity
- Status updates automatically based on availability

### Transaction Rules

1. **Issue Book**:

   - Issue date cannot be in the past
   - Return date defaults to issue date + 15 days
   - Maximum loan period is 15 days
   - Only active members can borrow items
   - Only available products can be issued

2. **Return Book**:
   - Fine: ₹10 per day for late returns
   - Fine must be paid before completing return
   - "Fine Paid" checkbox must be checked if fine is applicable
   - Transaction cannot be completed without fine payment

## 🗂️ Project Structure

```
library-management-system/
├── backend/
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Authentication middleware
│   ├── server.js         # Express server
│   ├── seed.js           # Database seeder
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/   # Reusable components
    │   ├── context/      # Auth context
    │   ├── pages/        # Page components
    │   │   ├── Maintenance/
    │   │   ├── Transactions/
    │   │   └── Reports/
    │   ├── services/     # API service
    │   ├── App.jsx       # Main app component
    │   └── main.jsx      # Entry point
    └── package.json
```

## 🔐 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/verify` - Verify JWT token

### Members (Protected)

- `GET /api/members` - Get all members
- `POST /api/members` - Create member (Admin only)
- `PUT /api/members/:id` - Update member (Admin only)
- `DELETE /api/members/:id` - Delete member (Admin only)

### Products (Protected)

- `GET /api/products` - Get all products
- `GET /api/products/search/availability` - Check availability
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Transactions (Protected)

- `GET /api/transactions` - Get all transactions
- `POST /api/transactions/issue` - Issue book/movie
- `POST /api/transactions/return` - Return book/movie

### Reports (Protected)

- `GET /api/reports/books` - Get books report
- `GET /api/reports/movies` - Get movies report
- `GET /api/reports/active-memberships` - Get active memberships
- `GET /api/reports/active-issues` - Get active issues
- `GET /api/reports/overdue-returns` - Get overdue returns
- `GET /api/reports/statistics` - Get dashboard statistics

### Users (Protected, Admin only)

- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🎨 UI/UX Features

- Clean, corporate design with Tailwind CSS
- Responsive layout for all screen sizes
- Role-based navigation (dynamic menu based on user role)
- Modal notifications for success/error messages
- Real-time search and filtering
- Color-coded status indicators
- Professional dashboard with statistics cards

## 📝 Notes

- MongoDB must be running before starting the backend
- Run `node seed.js` to create default users
- The frontend is configured to proxy API requests to `http://localhost:5000`
- All passwords are hashed using bcryptjs
- JWT tokens expire after 24 hours (configurable)

## 🤝 Contributing

This is a demonstration project for an enterprise library management system. Feel free to fork and customize for your needs.

## 📄 License

ISC

---

**Built with ❤️ using React.js, Node.js, Express.js, and MongoDB**
