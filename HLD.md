# Food Delivery System - High-Level Design (HLD)

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Project Structure](#project-structure)
3. [Architecture](#architecture)
4. [Technology Stack](#technology-stack)
5. [Component Details](#component-details)
6. [Data Flow](#data-flow)
7. [Key Features](#key-features)

---

## System Overview

This is a **Full-Stack Microservices-based Food Delivery Platform** built with Node.js, Express, MongoDB, React, and real-time communication using WebSockets. The system supports multiple user roles: Customers, Restaurants, Riders, and Admins.

**Architecture Pattern:** Microservices + Event-Driven Architecture
**Deployment:** Docker containerized services
**Real-time Communication:** Socket.io
**Monitoring:** Prometheus + Grafana
**Payment Integration:** Stripe

---

## Project Structure

### Folder Organization:

```
Food Delivery System/
├── frontend/                    # React + Vite Frontend Application
├── services/                    # Microservices Backend
│   ├── auth/                   # Authentication & User Management
│   ├── restaurant/             # Restaurant Management & Orders
│   ├── rider/                  # Rider Management & Delivery Tracking
│   ├── admin/                  # Admin Dashboard & Analytics
│   ├── realtime/               # WebSocket Server (Real-time Updates)
│   └── utils/                  # Shared Utilities & Common Services
├── load-tests/                 # Performance Testing Scripts
├── monitoring/                 # Prometheus & Grafana Setup
└── README.md
```

---

## Architecture

### High-Level System Diagram:

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENTS                                 │
│        (Web Browser, Mobile App, Admin Panel)                   │
└────────────────┬────────────────────────────┬────────────────────┘
                 │                            │
         ┌───────▼─────────────┐      ┌──────▼──────────────┐
         │   FRONTEND (React)  │      │   ADMIN FRONTEND    │
         │  - Vite Build       │      │   - Dashboard       │
         │  - TypeScript       │      │   - Management      │
         │  - Tailwind CSS     │      │   - Analytics       │
         │  - Leaflet Maps     │      │   - Monitoring      │
         └────────┬────────────┘      └──────┬──────────────┘
                  │                          │
                  └──────────────┬───────────┘
                                 │
         ┌───────────────────────▼────────────────────────┐
         │        API GATEWAY / LOAD BALANCER             │
         └───────────────────────┬────────────────────────┘
                                 │
    ┌────────────┬────────────┬──┴──┬─────────────┬────────────┐
    │            │            │     │             │            │
┌───▼───┐  ┌────▼────┐  ┌────▼──┐ ┌▼────────┐ ┌──▼─────┐ ┌────▼───┐
│ AUTH  │  │RESTAURANT│  │RIDER  │ │ REALTIME│ │ ADMIN  │ │ UTILS  │
│SERVICE│  │ SERVICE  │  │SERVICE│ │ SERVICE │ │SERVICE │ │SERVICE │
└───┬───┘  └────┬────┘  └────┬──┘ └┬────────┘ └──┬─────┘ └────┬───┘
    │           │            │     │             │            │
    └───────────┴────────────┴─────┴─────────────┴────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
    ┌───▼────┐     ┌────▼────┐    ┌────▼───┐
    │MongoDB │     │ RabbitMQ│    │ Redis  │
    │Database│     │(Messaging)   │(Cache) │
    └────────┘     └─────────┘    └────────┘
        │               │
        └───────┬───────┘
                │
    ┌───────────▼────────────┐
    │ MONITORING STACK       │
    │ - Prometheus           │
    │ - Grafana              │
    │ - prom-client metrics  │
    └────────────────────────┘
```

### Microservices Architecture:

| Service | Purpose | Port | Key Features |
|---------|---------|------|--------------|
| **Auth** | User authentication, JWT tokens, Google OAuth | 5000 | Login, Register, OAuth |
| **Restaurant** | Restaurant management, menu, orders | 5001 | CRUD operations, Order processing |
| **Rider** | Rider management, delivery tracking | 5002 | Location tracking, delivery status |
| **Admin** | Admin dashboard, analytics | 5003 | Analytics, User management |
| **Realtime** | WebSocket server for live updates | 5004 | Socket.io, real-time notifications |
| **Utils** | Shared utilities, helpers | 5005 | Common functions, shared services |

---

## Technology Stack

### Frontend:
- **Framework:** React 19.2.4
- **Build Tool:** Vite 8.0.1
- **Language:** TypeScript 5.9.3
- **Styling:** Tailwind CSS 4.2.2
- **State Management:** React Context API
- **Routing:** React Router v7
- **Real-time:** Socket.io Client
- **Maps:** Leaflet + React Leaflet (for delivery tracking)
- **Payment:** Stripe.js
- **HTTP Client:** Axios
- **UI Components:** React Icons, React Hot Toast
- **Authentication:** Google OAuth

### Backend:
- **Runtime:** Node.js
- **Framework:** Express 5.2.1
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Real-time:** Socket.io
- **Message Queue:** RabbitMQ (AMQP)
- **Monitoring:** Prometheus (prom-client)
- **File Upload:** Multer
- **CORS:** Express CORS
- **Environment:** Dotenv

### DevOps & Monitoring:
- **Containerization:** Docker
- **Monitoring:** Prometheus + Grafana
- **Build:** Vite for frontend, TypeScript compiler for backend
- **Testing:** Load testing scripts (Jest-like)

---

## Component Details

### 1. Frontend Application (`/frontend`)

**Structure:**
```
frontend/src/
├── pages/              # Route pages
│   ├── Home.tsx        # Landing page
│   ├── Login.tsx       # Authentication
│   ├── Restaurant.tsx  # Restaurant listing
│   ├── Cart.tsx        # Shopping cart
│   ├── Checkout.tsx    # Order checkout
│   ├── Orders.tsx      # User orders history
│   ├── OrderPage.tsx   # Single order details
│   ├── RiderDashboard.tsx  # Rider delivery management
│   ├── Admin.tsx       # Admin panel
│   └── SelectRole.tsx  # Role selection
├── components/         # Reusable React components
│   ├── Navbar.tsx
│   ├── RestaurantCart.tsx
│   ├── OrderCard.tsx
│   ├── AddMenuItem.tsx
│   ├── protectedRoute.tsx  # Auth-protected routes
│   └── publicRoute.tsx     # Public routes
├── context/            # React Context
│   ├── AppContext.tsx  # Global app state
│   └── SocketContext.tsx # WebSocket state
├── utils/              # Helper functions
│   └── orderflow.ts    # Order processing logic
├── types.ts            # TypeScript types
└── main.tsx            # Entry point
```

**Key Pages & Features:**
- **Home:** Browse restaurants
- **Restaurant:** View menu and items
- **Cart:** Add/remove items
- **Checkout:** Address & payment
- **Orders:** Track order status
- **RiderDashboard:** Delivery tracking with maps
- **Admin:** Management panel

---

### 2. Authentication Service (`/services/auth`)

**Responsibilities:**
- User registration and login
- JWT token generation
- Google OAuth integration
- User profile management
- Password management

**Routes:**
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login user
POST   /api/auth/google        - Google OAuth login
GET    /api/auth/profile       - Get user profile
PUT    /api/auth/profile       - Update profile
POST   /api/auth/logout        - Logout user
```

**Database Model:** User
```typescript
{
  _id: ObjectId
  email: string
  password: string (hashed)
  name: string
  phone: string
  role: "customer" | "restaurant" | "rider" | "admin"
  createdAt: Date
  updatedAt: Date
}
```

---

### 3. Restaurant Service (`/services/restaurant`)

**Responsibilities:**
- Restaurant management (CRUD)
- Menu & food items management
- Order processing
- Order history
- Revenue analytics

**Key Features:**
- Multer file upload for restaurant images
- RabbitMQ for async order processing
- Prometheus metrics tracking
- Pagination for large datasets

**Routes:**
```
GET    /api/restaurants           - List all restaurants
POST   /api/restaurants           - Create restaurant
GET    /api/restaurants/:id       - Get restaurant details
PUT    /api/restaurants/:id       - Update restaurant
DELETE /api/restaurants/:id       - Delete restaurant
POST   /api/menu-items            - Add menu item
GET    /api/menu-items/:restId    - Get menu items
PUT    /api/menu-items/:itemId    - Update menu item
DELETE /api/menu-items/:itemId    - Delete menu item
POST   /api/orders                - Create order
GET    /api/orders/:restId        - Get restaurant orders
PUT    /api/orders/:orderId       - Update order status
```

**Database Models:** Restaurant, MenuItem, Order

---

### 4. Rider Service (`/services/rider`)

**Responsibilities:**
- Rider registration & management
- Delivery assignment
- Real-time location tracking
- Delivery status updates
- Performance analytics

**Routes:**
```
POST   /api/riders              - Register rider
GET    /api/riders/:id          - Get rider profile
PUT    /api/riders/:id          - Update rider
GET    /api/deliveries          - Get assigned deliveries
PUT    /api/deliveries/:id      - Update delivery status
POST   /api/location            - Update current location
```

---

### 5. Real-time Service (`/services/realtime`)

**Responsibilities:**
- WebSocket server for live updates
- Order status notifications
- Delivery location broadcasts
- Chat/messaging between users

**Socket Events:**
```javascript
// Client to Server
emit('join_room', {orderId, userId})
emit('leave_room', {orderId})
emit('send_message', {message, room})
emit('update_location', {latitude, longitude, riderID})

// Server to Client
on('order_updated', {status, details})
on('rider_location', {latitude, longitude})
on('new_message', {message, sender})
on('delivery_assigned', {rider, estimatedTime})
```

---

### 6. Admin Service (`/services/admin`)

**Responsibilities:**
- User management
- Restaurant management
- Order analytics
- System monitoring
- Revenue reports

**Routes:**
```
GET    /api/admin/dashboard      - Dashboard statistics
GET    /api/admin/users          - List all users
GET    /api/admin/restaurants    - List all restaurants
GET    /api/admin/orders         - All orders
GET    /api/admin/analytics      - Analytics data
```

---

### 7. Utils Service (`/services/utils`)

**Shared Utilities:**
- Common middleware
- Helper functions
- Validation schemas
- Error handling
- Logging utilities

---

## Data Flow

### 1. Order Creation Flow:
```
Customer Order → Frontend (React)
    ↓
POST /api/orders (Restaurant Service)
    ↓
Database (MongoDB) - Order Created
    ↓
RabbitMQ Message Published
    ↓
Realtime Service - Broadcast to Restaurant & Admin
    ↓
Socket Event: 'new_order' → Restaurant receives notification
    ↓
Admin & Rider notified via Realtime Service
```

### 2. Real-time Location Tracking:
```
Rider Mobile App (GPS Update)
    ↓
Socket.io emit('update_location')
    ↓
Realtime Service
    ↓
Socket.io broadcast('rider_location')
    ↓
Customer App - Live map update (Leaflet)
```

### 3. Payment Flow:
```
Checkout Page (React)
    ↓
Stripe.js (Client-side tokenization)
    ↓
POST /api/payment → Restaurant Service
    ↓
Stripe API (Server-side verification)
    ↓
Payment Success/Failure Response
    ↓
Order Status Update
```

---

## Key Features

### ✅ User Roles:
1. **Customer:** Browse restaurants, place orders, track delivery, payment
2. **Restaurant:** Manage menu, view orders, update status, analytics
3. **Rider:** Accept deliveries, track location, update status
4. **Admin:** Monitor system, manage users, view analytics

### ✅ Core Functionality:
- User authentication (Email + Password + Google OAuth)
- Restaurant search & filtering
- Menu browsing with items
- Shopping cart management
- Order placement & payment (Stripe)
- Real-time order tracking
- Live delivery tracking with maps
- Order history
- Admin dashboard & analytics
- Performance monitoring

### ✅ Technical Features:
- JWT-based authentication
- Microservices architecture
- Real-time WebSocket communication
- Async processing with RabbitMQ
- Prometheus metrics & Grafana monitoring
- Docker containerization
- Load testing capabilities
- Error handling & logging

---

## Testing & Performance

### Load Tests (`/load-tests`):
- `load-test.js` - Basic load testing
- `stress-test.js` - Stress testing
- `spike-test.js` - Spike testing
- `restaurant-test.js` - Restaurant-specific testing

### Monitoring Stack:
- **Prometheus:** Metrics collection
- **Grafana:** Visualization dashboard
- **Docker Compose:** Easy deployment of monitoring stack

---

## Deployment

### Docker Setup:
Each service has a Dockerfile for containerization:
```bash
# Services containerized
- auth
- restaurant
- rider
- admin
- realtime
- utils
```

### Monitoring:
```bash
docker-compose up  # Start Prometheus + Grafana
```

---

## Database Schema Overview

### Users Collection:
```
{
  email, password, name, phone, role, address, createdAt
}
```

### Restaurants Collection:
```
{
  name, cuisines, address, location, rating, image, phone
}
```

### Orders Collection:
```
{
  customerId, restaurantId, items[], status, total, deliveryAddress, createdAt
}
```

### Riders Collection:
```
{
  name, phone, rating, currentLocation, available, assignments
}
```

---

## Security Considerations

✅ JWT token-based authentication
✅ Password hashing (bcrypt assumed)
✅ CORS protection
✅ Input validation & sanitization
✅ Error message sanitization
✅ Environment variable protection (dotenv)

---

## Future Enhancements

- [ ] Payment gateway integration improvements
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Advanced analytics dashboard
- [ ] AI-based restaurant recommendations
- [ ] Loyalty/rewards program
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Advanced caching with Redis
- [ ] Kubernetes deployment

---

## Getting Started

### Frontend:
```bash
cd frontend
npm install
npm run dev
```

### Services:
```bash
cd services/auth
npm install
npm run dev
```

### Monitoring:
```bash
cd monitoring
docker-compose up
```

---

## Summary

This is a **production-ready food delivery system** with:
- ✅ Scalable microservices architecture
- ✅ Real-time communication
- ✅ Complete payment integration
- ✅ Admin dashboard & analytics
- ✅ Performance monitoring
- ✅ Docker containerization
- ✅ Modern tech stack (React, Node.js, TypeScript, MongoDB)

---

*Document Generated: 2026-06-09*
