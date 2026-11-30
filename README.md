# BookEase – Hotel Booking Platform

A full-stack hotel booking platform for Rwanda built with React, Express, Node.js, and PostgreSQL.

---

## Tech Stack

| Layer    | Technology                                                    |
|----------|---------------------------------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router DOM v6, Axios     |
| Backend  | Node.js, Express.js, CommonJS                                 |
| Database | PostgreSQL, Prisma ORM                                        |
| Auth     | JWT, bcryptjs, HTTP-only cookies                              |
| Icons    | Lucide React                                                  |

---

## Project Structure

```
bookease/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/        Navbar, Footer, HotelCard, RoomCard, ImageGallery, StarRating, ProtectedRoute
│       ├── context/           AuthContext, SearchContext
│       ├── hooks/             useBookings
│       ├── layouts/           MainLayout, AdminLayout
│       ├── pages/
│       │   ├── admin/         AdminDashboard, AdminHotels, AdminRooms, AdminBookings, AdminCustomers
│       │   ├── HomePage
│       │   ├── HotelsPage
│       │   ├── HotelDetailPage
│       │   ├── BookingPage
│       │   ├── BookingConfirmationPage
│       │   ├── MyBookingsPage
│       │   ├── LoginPage
│       │   └── RegisterPage
│       ├── services/          api.js (Axios instance), index.js (all service calls)
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   └── src/
│       ├── config/            database.js, jwt.js
│       ├── controllers/       auth, hotel, room, booking, admin
│       ├── middleware/        auth, authorize, validate, errorHandler
│       ├── routes/            auth, hotel, room, booking, admin
│       ├── services/          auth, hotel, room, booking, admin
│       ├── validators/        auth, hotel, room, booking (Joi schemas)
│       └── server.js
│   └── prisma/
│       ├── schema.prisma
│       └── seed.js
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher — https://nodejs.org
- **PostgreSQL** v14 or higher — https://www.postgresql.org/download
- **npm** v8 or higher (bundled with Node.js)

Verify:
```bash
node --version
npm --version
psql --version
```

---

## Local Setup

### 1. Create the PostgreSQL database

```bash
psql -U postgres
```
```sql
CREATE DATABASE bookease;
\q
```

### 2. Configure environment variables

**Backend** — open `backend/.env` and set your PostgreSQL password:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/bookease?schema=public"
JWT_SECRET="bookease-super-secret-jwt-key-change-in-production-2024"
PORT=5000
FRONTEND_URL="http://localhost:5173"
NODE_ENV="development"
```

**Frontend** — create `frontend/.env` with:
```env
VITE_API_URL="/api"
```
The Vite development server proxies `/api` requests to `http://localhost:5000`. In production, route `/api` to the backend or set `VITE_API_URL` to the backend's public API URL; do not use `localhost` for a deployed frontend.

### 3. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 4. Run database migration

```bash
cd backend
npx prisma migrate dev --name init
```

This creates all tables in your PostgreSQL database.

### 5. Seed the database

```bash
npm run db:seed
```

This creates **11 fictional demonstration hotels, 49 room types with 3 rooms of inventory each, all facilities, 22 sample reviews, 4 demo user accounts, and 3 sample bookings**. The seed is safe to run multiple times and updates the same sample records instead of duplicating them.

Expected output:
```
  Hotels   : 11
  Room types: 49
  Sample reviews: 22
  Bookings : 3
```

After seeding, the homepage shows featured hotels immediately — no admin setup required.

### 6. Start the backend

```bash
# Inside backend/
npm run dev
```

API runs at `http://localhost:5000`  
Health check: `http://localhost:5000/health`

### 7. Start the frontend

Open a new terminal:

```bash
# Inside frontend/
npm run dev
```

App runs at `http://localhost:5173`

---

## Login Credentials

| Role       | Email                | Password     |
|------------|----------------------|--------------|
| Admin      | admin@bookease.rw    | Admin@123    |
| Customer 1 | alice@example.com    | Customer@123 |
| Customer 2 | bob@example.com      | Customer@123 |
| Customer 3 | claire@example.com   | Customer@123 |

These are local-development demo accounts only. Passwords are stored as bcrypt hashes. Admin accounts are redirected to `/admin` on login; customer accounts land on the homepage.

---

## Sample Hotels (pre-loaded by seed)

The seed creates **11 clearly labelled fictional demonstration properties** across 5 Rwandan destinations — immediately visible after setup. These names do not identify or represent actual operating hotels.

| # | Hotel                      | City       | ★     | Room types |
|---|----------------------------|------------|-------|-------|
| 1 | Grand Kigali Hotel         | Kigali     | ★★★★★ | 5     |
| 2 | City Plaza Kigali          | Kigali     | ★★★★  | 4     |
| 3 | Hilltop Boutique Hotel     | Kigali     | ★★★★  | 4     |
| 4 | Kigali Urban Lodge         | Kigali     | ★★★   | 4     |
| 5 | Volcano View Lodge         | Musanze    | ★★★★★ | 5     |
| 6 | Musanze Gorilla Guesthouse | Musanze    | ★★★   | 4     |
| 7 | Lake Kivu Resort           | Rubavu     | ★★★★★ | 5     |
| 8 | Gisenyi Beach Hotel        | Rubavu     | ★★★   | 4     |
| 9 | Huye Mountain Hotel        | Huye       | ★★★   | 4     |
|10 | Nyungwe Forest Lodge       | Huye       | ★★★★★ | 5     |
|11 | Akagera Safari Lodge       | Nyagatare  | ★★★★  | 5     |

**Total: 11 demo hotels · 49 room types · 147 inventory units**

Standard, Deluxe and Executive demonstration prices are RWF 35,000, RWF 55,000 and RWF 85,000 per night respectively. These and all other sample prices are illustrative only, not verified market prices. Room inventory is checked against overlapping pending and confirmed reservations.

> All hotels and reviews are fictional sample data for local development. Their cards and detail pages are labelled as demonstrations, and their contact information is marked as sample. Photos are from [Unsplash](https://unsplash.com) under the Unsplash License and are illustrative only.

> The seed is **idempotent** — safe to run multiple times. It reconciles the sample hotels, images, facilities, rooms, reviews and demo accounts without duplicating them.

---

## Features

**Customer-facing**
- Browse and search hotels by city, price, star rating, and facilities
- View hotel details with image gallery, room listings, and facilities
- Check room availability by date and guest count
- 3-step booking: dates → guest info → payment method
- View booking history and cancel eligible reservations
- Unique booking reference for every reservation

**Admin dashboard** (`/admin`)
- Dashboard with live stats: hotels, rooms, customers, revenue, booking counts, monthly chart
- Full CRUD for hotels — add/edit/delete with image management and facility assignment
- Full CRUD for rooms — add/edit/delete with per-hotel filtering and category management
- Reservation management — view all bookings, update status (Pending → Confirmed → Completed / Cancelled)
- Customer management — view all registered customers with booking history

**Backend**
- JWT authentication with HTTP-only cookie + Authorization header support
- Role-based access control (CUSTOMER / ADMIN)
- Double-booking prevention using Prisma transactions
- Paginated, filterable, sortable API responses
- Centralized error handling and Joi input validation

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint         | Auth | Description            |
|--------|------------------|------|------------------------|
| POST   | /auth/register   | —    | Register customer      |
| POST   | /auth/login      | —    | Login, returns JWT     |
| POST   | /auth/logout     | —    | Clear auth cookie      |
| GET    | /auth/me         | ✓    | Get current user       |

### Hotels
| Method | Endpoint           | Auth  | Description                      |
|--------|--------------------|-------|----------------------------------|
| GET    | /hotels            | —     | List hotels (search + filter)    |
| GET    | /hotels/facilities | —     | List all facilities              |
| GET    | /hotels/:id        | —     | Get hotel with rooms and images  |
| POST   | /hotels            | Admin | Create hotel                     |
| PUT    | /hotels/:id        | Admin | Update hotel                     |
| DELETE | /hotels/:id        | Admin | Delete hotel                     |

**Query params:** `search`, `city`, `minRating`, `maxRating`, `facilities` (comma-separated), `minPrice`, `maxPrice`, `sortBy` (`rating`|`price`|`name`), `sortOrder` (`asc`|`desc`), `page`, `limit`

### Rooms
| Method | Endpoint                | Auth  | Description              |
|--------|-------------------------|-------|--------------------------|
| GET    | /rooms                  | —     | List rooms (filterable)  |
| GET    | /rooms/:id              | —     | Get room by ID           |
| GET    | /rooms/:id/availability | —     | Check date availability  |
| POST   | /rooms                  | Admin | Create room              |
| PUT    | /rooms/:id              | Admin | Update room              |
| DELETE | /rooms/:id              | Admin | Delete room              |

**Query params:** `hotelId`, `category`, `minPrice`, `maxPrice`, `minCapacity`, `checkIn`, `checkOut`, `page`, `limit`

### Bookings
| Method | Endpoint               | Auth     | Description           |
|--------|------------------------|----------|-----------------------|
| POST   | /bookings              | Customer | Create booking        |
| GET    | /bookings/my-bookings  | Customer | Get own bookings      |
| GET    | /bookings/:id          | Customer | Get booking by ID     |
| PATCH  | /bookings/:id/cancel   | Customer | Cancel booking        |

### Admin
| Method | Endpoint                     | Auth  | Description              |
|--------|------------------------------|-------|--------------------------|
| GET    | /admin/dashboard             | Admin | Stats and recent data    |
| GET    | /admin/bookings              | Admin | All bookings (paginated) |
| PATCH  | /admin/bookings/:id/status   | Admin | Update booking status    |
| GET    | /admin/customers             | Admin | All customers            |

---

## Database Models

| Model       | Description                              |
|-------------|------------------------------------------|
| User        | Customers and admins (role-based)        |
| Hotel       | Hotel listings with location and rating  |
| HotelImage  | Photos linked to hotels                  |
| Room        | Rooms belonging to hotels                |
| RoomImage   | Photos linked to rooms                   |
| Facility    | Amenities (many-to-many with hotels)     |
| Booking     | Reservations with status tracking        |
| Payment     | Payment records linked to bookings       |

**Booking statuses:** `PENDING` → `CONFIRMED` → `COMPLETED` or `CANCELLED`  
**Payment statuses:** `UNPAID` → `PAID` or `REFUNDED`

---

## Sample Hotels

| Hotel                      | City       | Stars |
|----------------------------|------------|-------|
| Kigali Marriott Hotel      | Kigali     | ★★★★★ |
| Radisson Blu Hotel Kigali  | Kigali     | ★★★★★ |
| The Retreat by Heaven      | Kigali     | ★★★★  |
| Virunga Lodge              | Musanze    | ★★★★★ |
| Lake Kivu Serena Hotel     | Rubavu     | ★★★★★ |
| Huye Mountain Hotel        | Huye       | ★★★   |
| Nyagatare Safari Lodge     | Nyagatare  | ★★★★  |
| One&Only Nyungwe House     | Huye       | ★★★★★ |

Room prices are in **Rwandan Francs (RWF)**, ranging from 35,000 to 900,000 RWF per night.

Room categories: Standard Room, Deluxe Room, Executive Room, Family Room, Presidential Suite.

---

## Payment System

This application uses a **simulated payment system** — no real money is transferred. Payment records are stored in the database with statuses (`UNPAID`, `PAID`, `REFUNDED`). The system is structured for future integration with:

- MTN Mobile Money
- Airtel Money
- Credit / Debit Card (Visa, Mastercard)

---

## Useful Commands

```bash
# Backend
npm run dev          # Start dev server with nodemon
npm run start        # Start production server
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed the database
npm run db:reset     # Reset DB and re-seed
npm run db:studio    # Open Prisma Studio at localhost:5555

# Frontend
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

---

## Troubleshooting

**"Cannot connect to database"**  
Confirm PostgreSQL is running and `DATABASE_URL` in `backend/.env` has the correct password and database name.

**"Prisma Client not found"**  
```bash
cd backend && npx prisma generate
```

**"Port 5000 already in use"**  
Change `PORT` in `backend/.env` and update the `/api` proxy target in `frontend/vite.config.js` to match.

**"Module not found: cookie-parser"**  
```bash
cd backend && npm install
```

**Frontend shows blank page or network errors**  
Confirm the backend is running on port 5000 and `frontend/.env` contains `VITE_API_URL=/api`. For production, make sure `/api` is routed to the backend or configure its public API URL.
