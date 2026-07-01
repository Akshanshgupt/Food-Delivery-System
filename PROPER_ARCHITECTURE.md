# Food Delivery System - Proper Architecture Document

## 1. SYSTEM ARCHITECTURE OVERVIEW

### 1.1 Architecture Type: **Microservices + Event-Driven Architecture**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                              │
│                                                                          │
│  ┌──────────────────┐         ┌───────────────────┐                    │
│  │ React Frontend   │         │  Admin Dashboard  │                    │
│  │ (Vite + TS)      │         │  (React + TS)     │                    │
│  │ - Leaflet Maps   │         │  - Analytics      │                    │
│  │ - Stripe Payment │         │  - Monitoring     │                    │
│  │ - Socket.io      │         │  - User Mgmt      │                    │
│  └────────┬─────────┘         └────────┬──────────┘                    │
└───────────┼──────────────────────────────┼─────────────────────────────┘
            │                              │
            └──────────────┬───────────────┘
                           │
        ┌──────────────────▼───────────────────┐
        │     API GATEWAY / SERVICE MESH       │
        │  - Request Routing                   │
        │  - Load Balancing                    │
        │  - Rate Limiting                     │
        │  - CORS Handling                     │
        └──────────────────┬───────────────────┘
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
    │    MICROSERVICES LAYER                     │
    │                      │                      │
    ▼                      ▼                      ▼
┌────────────────┐  ┌─────────────────┐  ┌──────────────────┐
│  AUTH SERVICE  │  │REALTIME SERVICE │  │ RESTAURANT/ORDER │
│  (Port: 5000)  │  │(Socket.io)      │  │ (Port: 5001)     │
│                │  │(Port: 5004)     │  │                  │
│ • JWT Auth     │  │                 │  │ • Restaurant Mgmt│
│ • Google OAuth │  │ • Live Updates  │  │ • Order Process  │
│ • User Mgmt    │  │ • Notifications │  │ • Menu Items     │
│ • Role-based   │  │ • Location Track│  │ • Payments       │
└────────┬───────┘  └────────┬────────┘  └────────┬─────────┘
         │                   │                    │
         └───────────────────┼────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
    ┌─────────┐        ┌──────────┐       ┌────────────┐
    │  RIDER  │        │  ADMIN   │       │   UTILS    │
    │ SERVICE │        │ SERVICE  │       │  SERVICE   │
    │         │        │          │       │            │
    │ • Track │        │ Analytics│       │ • Helpers  │
    │ • Status│        │ • Reports│       │ • Validation
    │ • Assign│        │ • Users  │       │ • Logging  │
    └────┬────┘        └────┬─────┘       └─────┬──────┘
         │                  │                    │
         └──────────────────┼────────────────────┘
                            │
         ┌──────────────────┴──────────────────┐
         │                                     │
         ▼                                     ▼
    ┌─────────────┐                    ┌──────────────┐
    │  MESSAGING  │                    │   DATABASES  │
    │             │                    │              │
    │ RabbitMQ    │                    │ MongoDB      │
    │ - Payment   │                    │ - Users      │
    │ - Orders    │                    │ - Orders     │
    │ - Events    │                    │ - Riders     │
    │             │                    │ - Restaurants│
    └─────────────┘                    └──────────────┘
         │                                     │
         └──────────────────┬──────────────────┘
                            │
         ┌──────────────────▼──────────────────┐
         │    OBSERVABILITY LAYER              │
         │                                     │
         │ • Prometheus (Metrics)              │
         │ • Grafana (Dashboards)              │
         │ • Structured Logging                │
         │ • Distributed Tracing               │
         └─────────────────────────────────────┘
```

---

## 2. DETAILED LAYER BREAKDOWN

### 2.1 PRESENTATION LAYER

#### **Frontend Application (React + Vite)**

**Stack:**
```
React 19.2.4
├── Vite (Build Tool)
├── TypeScript 5.9.3
├── Tailwind CSS 4.2.2
├── React Router v7 (Client-side routing)
├── Axios (HTTP client)
├── Socket.io Client (WebSocket)
└── Leaflet + React-Leaflet (Maps)
```

**Folder Structure:**
```
frontend/src/
├── pages/
│   ├── Home.tsx              → Restaurant listing & search
│   ├── Login.tsx             → OAuth & JWT auth
│   ├── Restaurant.tsx        → Menu browsing
│   ├── Cart.tsx              → Cart management
│   ├── Checkout.tsx          → Order placement + payment
│   ├── Orders.tsx            → Order history
│   ├── OrderPage.tsx         → Single order detail
│   ├── RiderDashboard.tsx    → Rider delivery management
│   ├── Admin.tsx             → Admin panel
│   └── SelectRole.tsx        → Role selection
│
├── components/
│   ├── protectedRoute.tsx    → Role-based access control
│   ├── publicRoute.tsx       → Public access routes
│   ├── Navbar.tsx            → Navigation
│   ├── RestaurantCart.tsx    → Restaurant info card
│   ├── OrderCard.tsx         → Order display
│   ├── RiderCurrentOrder.tsx → Current delivery
│   ├── UserOrderMap.tsx      → Real-time delivery map
│   ├── RiderOrderMap.tsx     → Route optimization
│   └── AddMenuItem.tsx       → Menu management
│
├── context/
│   ├── AppContext.tsx        → Global state (user, cart, location)
│   └── SocketContext.tsx     → WebSocket connection & events
│
├── types.ts                  → TypeScript interfaces
├── utils/
│   └── orderflow.ts          → Business logic helpers
│
├── index.css                 → Global styles
└── main.tsx                  → Entry point
```

**Key Technologies in Frontend:**
- **React Router**: Client-side routing
- **Context API**: State management
- **Socket.io**: Real-time connection
- **Axios**: API calls
- **Stripe.js**: Payment integration
- **Leaflet**: Maps & location tracking

---

### 2.2 API GATEWAY LAYER

**Purpose**: Single entry point for all frontend requests

**Responsibilities:**
- Request routing to appropriate microservice
- Authentication verification
- Rate limiting
- CORS handling
- Request/response transformation
- Load balancing (if using nginx/HAProxy)

**Example Flow:**
```
Frontend Request
    ↓
POST /api/auth/login
    ↓
Gateway (Routes to AUTH Service on :5000)
    ↓
Response back to Frontend
```

---

### 2.3 MICROSERVICES LAYER

#### **Service 1: AUTH SERVICE (Port: 5000)**

**Responsibilities:**
```
├── User Authentication
│   ├── JWT Token Generation
│   ├── Token Verification
│   ├── Google OAuth Integration
│   └── Session Management
├── User Management
│   ├── User Registration
│   ├── Profile Management
│   └── Role Assignment
└── Authorization
    ├── Role-based Access Control (RBAC)
    └── Permission Management
```

**Database Schema:**
```typescript
User {
    _id: ObjectId              (Primary Key)
    name: String               (Required)
    email: String              (Unique, Required)
    image: String              (OAuth profile picture)
    role: "customer" | "rider" | "seller" | null
    createdAt: Date
    updatedAt: Date
}
```

**API Endpoints:**
```
POST   /api/auth/google        → Google OAuth login
GET    /api/auth/me            → Get current user
PUT    /api/auth/role          → Assign/update user role
```

**Key Features:**
- Google OAuth using googleapis client
- JWT tokens with 15-day expiry
- TryCatch middleware for error handling
- CORS enabled

---

#### **Service 2: RESTAURANT SERVICE (Port: 5001)**

**Responsibilities:**
```
├── Restaurant Management
│   ├── CRUD operations
│   ├── Restaurant verification
│   ├── Availability status
│   └── Location tracking (Geospatial)
├── Menu Management
│   ├── Menu items CRUD
│   ├── Item pricing
│   └── Item availability
├── Order Processing
│   ├── Order creation
│   ├── Order status tracking
│   ├── Order history
│   └── Order cancellation
├── Payment Processing
│   ├── Stripe integration
│   ├── Payment verification
│   └── Transaction logging
└── Monitoring
    └── Prometheus metrics
```

**Database Schemas:**

```typescript
Restaurant {
    _id: ObjectId
    name: String
    description: String
    image: String (uploaded via Multer)
    ownerId: String (User._id reference)
    phone: Number
    isVerified: Boolean
    autoLocation: {
        type: "Point"
        coordinates: [longitude, latitude]  (GeoJSON format)
        formattedAddress: String
    }
    isOpen: Boolean (default: false)
    createdAt: Date
}

// 2DSphere index for geospatial queries
Restaurant.index({ autoLocation: "2dsphere" })
```

```typescript
MenuItem {
    _id: ObjectId
    restaurantId: String (Foreign Key)
    name: String
    description: String
    price: Number
    category: String
    image: String
    isAvailable: Boolean
    createdAt: Date
}
```

```typescript
Order {
    _id: ObjectId
    userId: String (Foreign Key to User)
    restaurantId: String
    restaurantName: String
    riderId: String | null (Assigned later)
    riderName: String | null
    riderPhone: Number | null
    
    items: [{
        itemId: String
        name: String
        price: Number
        quantity: Number
    }]
    
    subtotal: Number
    deliveryFee: Number
    platformFee: Number (typically 5-10%)
    totalAmount: Number
    
    addressId: String
    deliveryAddress: {
        formattedAddress: String
        mobile: Number
        latitude: Number
        longitude: Number
    }
    
    distance: Number (in km, calculated)
    riderAmount: Number (delivery charge for rider)
    
    status: "placed" | "accepted" | "preparing" | 
            "ready_for_rider" | "rider_assigned" | 
            "picked_up" | "delivered" | "cancelled"
    
    paymentMethod: "razorpay" | "stripe"
    paymentStatus: "pending" | "paid" | "failed"
    
    expiresAt: Date (TTL for uncompleted orders)
    createdAt: Date
    updatedAt: Date
}
```

**API Routes:**
```
RESTAURANT ROUTES:
GET    /api/restaurants                  → List all (with geospatial query)
POST   /api/restaurants                  → Create (requires owner auth)
GET    /api/restaurants/:id              → Get details
PUT    /api/restaurants/:id              → Update
DELETE /api/restaurants/:id              → Delete

MENU ITEMS:
POST   /api/menuitem                     → Add item
GET    /api/menuitem/:restaurantId       → Get all items
PUT    /api/menuitem/:itemId             → Update
DELETE /api/menuitem/:itemId             → Delete

CART:
POST   /api/cart/add                     → Add to cart
GET    /api/cart/:userId                 → Get user cart
PUT    /api/cart/update                  → Update quantity
DELETE /api/cart/:itemId                 → Remove item

ADDRESS:
POST   /api/address                      → Save delivery address
GET    /api/address/:userId              → Get saved addresses
PUT    /api/address/:addressId           → Update
DELETE /api/address/:addressId           → Delete

ORDERS:
POST   /api/order                        → Create order (trigger payment)
GET    /api/order/user/:userId           → Get user orders
GET    /api/order/restaurant/:restId     → Get restaurant orders
PUT    /api/order/:orderId               → Update order status
GET    /api/order/:orderId               → Get order details
```

**Key Technologies:**
- **Multer**: File upload for images
- **Mongoose**: ODM for MongoDB
- **Stripe API**: Payment processing
- **RabbitMQ (AMQP)**: Event publishing
- **Prometheus**: Metrics tracking
- **JWT**: Authentication

**Example Middleware:**
```typescript
// Request tracking
app.use((req, res, next) => {
    const start = Date.now();
    
    // Track metrics
    httpRequestCounter.inc({
        method: req.method,
        route: req.path,
        status: res.statusCode
    });
    
    const duration = Date.now() - start;
    httpRequestDuration.observe({
        method: req.method,
        route: req.path,
        status: res.statusCode
    }, duration);
    
    next();
});
```

---

#### **Service 3: REALTIME SERVICE (Port: 5004)**

**Responsibilities:**
```
├── WebSocket Management
│   ├── Client connections
│   ├── Room management
│   └── Authentication
├── Event Broadcasting
│   ├── Order updates
│   ├── Rider assignments
│   ├── Location updates
│   └── Notifications
├── Room-based Communication
│   ├── User-specific rooms
│   ├── Restaurant rooms
│   └── Rider rooms
└── Connection Lifecycle
    ├── Connect handlers
    ├── Disconnect handlers
    └── Error handling
```

**Socket.io Implementation:**

```typescript
// Authentication Middleware
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth?.token;
        if (!token) return next(new Error("Unauthorized"));
        
        const decoded = jwt.verify(token, process.env.JWT_SEC!) as any;
        if (!decoded || !decoded.user) 
            return next(new Error("Unauthorized"));
        
        socket.data.user = decoded.user;
        next();
    } catch (error) {
        next(new Error("Unauthorized"));
    }
});

// Connection Handler
io.on("connection", (socket) => {
    const userId = socket.data.user._id;
    
    // Join user-specific room
    socket.join(`user:${userId}`);
    
    // Restaurant room
    if (socket.data.user.restaurantId) {
        socket.join(`restaurant:${socket.data.user.restaurantId}`);
    }
    
    // Rider room
    if (socket.data.user.role === "rider") {
        socket.join(`rider:${userId}`);
    }
});
```

**Socket Events:**

```javascript
// Order Events
socket.on('order:placed', (orderData) => {
    // Broadcast to restaurant
    io.to(`restaurant:${restaurantId}`).emit('order:new', orderData);
    // Notify admins
    io.to('admin-room').emit('order:new', orderData);
});

socket.on('order:accepted', (orderId) => {
    io.to(`user:${userId}`).emit('order:accepted', {orderId, status: 'accepted'});
});

// Rider Location Events
socket.on('rider:location_update', ({latitude, longitude, riderId}) => {
    io.to(`order:${orderId}`).emit('rider:location', {latitude, longitude});
});

// Real-time Notifications
socket.on('notification:send', (notification) => {
    io.to(`user:${recipientId}`).emit('notification:new', notification);
});

// Chat Events
socket.on('message:send', (message) => {
    io.to(`order:${orderId}`).emit('message:new', message);
});
```

**Room Structure:**
```
user:${userId}              → Individual user notifications
restaurant:${restId}        → Restaurant order notifications
rider:${riderId}            → Rider assignment & tracking
order:${orderId}            → Order-specific updates
admin-room                  → Admin notifications
```

---

#### **Service 4: RIDER SERVICE (Port: 5002)**

**Responsibilities:**
```
├── Rider Management
│   ├── Registration
│   ├── Profile management
│   └── Availability status
├── Delivery Assignment
│   ├── Automatic assignment algorithm
│   ├── Assignment notifications
│   └── Multiple deliveries
├── Location Tracking
│   ├── Real-time GPS updates
│   ├── Route optimization
│   └── Geolocation queries
├── Delivery Completion
│   ├── Pickup confirmation
│   ├── Delivery confirmation
│   └── Performance metrics
└── Event Consumer
    └── Listen to order:ready events from RabbitMQ
```

**Database Schema:**
```typescript
Rider {
    _id: ObjectId
    userId: String (Reference to User)
    name: String
    phone: Number
    vehicle: {
        type: "bike" | "car" | "scooter"
        number: String
    }
    rating: Number (default: 4.5)
    totalDeliveries: Number
    currentLocation: {
        type: "Point"
        coordinates: [longitude, latitude]
    }
    isAvailable: Boolean
    currentAssignments: [{
        orderId: String
        customerId: String
        restaurantId: String
        pickupLocation: {}
        deliveryLocation: {}
        status: String
    }]
    documents: {
        licenseNumber: String
        verificationStatus: Boolean
    }
    createdAt: Date
    updatedAt: Date
}
```

**API Routes:**
```
POST   /api/rider/register             → Register rider
GET    /api/rider/:riderId             → Get rider profile
PUT    /api/rider/:riderId             → Update profile
GET    /api/rider/available            → Get available riders
POST   /api/rider/assignment/:orderId  → Assign order
PUT    /api/rider/location             → Update location
PUT    /api/rider/order/:orderId/status → Update delivery status
GET    /api/rider/:riderId/history     → Delivery history
```

**Message Queue Integration:**
```typescript
// Listen for orders ready for pickup
startOrderReadyConsumer() {
    channel.consume('order_ready', (msg) => {
        const {orderId, restaurantId, deliveryLocation} = JSON.parse(msg.content);
        
        // Find nearest available rider
        const nearestRider = findNearestRider(restaurantLocation);
        
        // Assign to rider
        assignOrderToRider(nearestRider._id, orderId);
        
        // Emit to rider via Socket.io
        io.to(`rider:${nearestRider._id}`).emit('delivery:assigned', {
            orderId,
            pickupLocation: restaurantLocation,
            deliveryLocation,
            estimatedDistance: calculateDistance()
        });
    });
}
```

---

#### **Service 5: ADMIN SERVICE (Port: 5003)**

**Responsibilities:**
```
├── Analytics & Reporting
│   ├── Revenue reports
│   ├── Order statistics
│   ├── User statistics
│   └── Performance metrics
├── User Management
│   ├── User listing
│   ├── User verification
│   └── User blocking
├── Restaurant Management
│   ├── Restaurant verification
│   ├── Restaurant suspension
│   └── Restaurant analytics
├── Order Management
│   ├── Order tracking
│   ├── Dispute resolution
│   └── Cancellation handling
└── System Monitoring
    └── Health checks
```

**API Routes:**
```
GET    /api/admin/dashboard              → Dashboard statistics
GET    /api/admin/users                  → List all users
GET    /api/admin/restaurants            → List all restaurants
GET    /api/admin/orders                 → All orders
GET    /api/admin/analytics/revenue      → Revenue analytics
GET    /api/admin/analytics/orders       → Order analytics
PUT    /api/admin/restaurant/:id/verify  → Verify restaurant
```

---

#### **Service 6: UTILS SERVICE (Port: 5005)**

**Shared Utilities:**
```typescript
// Common Middleware
├── isAuth.ts                → JWT verification
├── trycatch.ts              → Error handling wrapper
├── errorHandler.ts          → Centralized error handling
├── logger.ts                → Structured logging
└── validators.ts            → Input validation

// Common Functions
├── distance.ts              → Calculate delivery distance
├── geolocation.ts           → Geospatial queries
├── payment.ts               → Payment processing helpers
├── notification.ts          → Notification sending
└── cache.ts                 → Caching helpers (Redis)
```

---

## 3. DATA FLOW & INTERACTIONS

### 3.1 Order Creation Flow (End-to-End)

```
┌─────────────────────────────────────────────────────────────┐
│ CUSTOMER PLACES ORDER (React Frontend)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │ POST /api/order       │
         │ (Cart data + Address) │
         │ (Axios call)          │
         └────────┬──────────────┘
                  │
                  ▼
         ┌──────────────────────────┐
         │ Restaurant Service       │
         │ - Validate items         │
         │ - Calculate total        │
         │ - Add delivery fee (5%)  │
         │ - Create Order doc       │
         └────────┬─────────────────┘
                  │
                  ▼
         ┌──────────────────────────┐
         │ Stripe Payment Process   │
         │ - Verify payment token   │
         │ - Charge customer        │
         │ - Update payment status  │
         └────────┬─────────────────┘
                  │
                  ├─ If Payment Failed
                  │  └─→ Return error
                  │
                  └─ If Payment Success
                     │
                     ▼
         ┌──────────────────────────┐
         │ Publish to RabbitMQ      │
         │ Event: "order_placed"    │
         └────────┬─────────────────┘
                  │
      ┌───────────┼───────────┐
      │           │           │
      ▼           ▼           ▼
   Notify      Notify       Notify
   Restaurant  Admin        Customer
      │           │           │
      ▼           ▼           ▼
   Socket.io  Socket.io   Socket.io
   Event      Event       Event
   
   ┌─────────────────────────────────────┐
   │ Restaurant Accept/Prepare Order     │
   │ PUT /api/order/:id/status → accepted│
   │ → Order Status: "accepted"          │
   │ → Publish "order_accepted" event    │
   │ → Socket.io notifies customer       │
   └─────────────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────────────┐
   │ Order Ready for Pickup              │
   │ PUT /api/order/:id/status → ready   │
   │ → Publish "order_ready" to RabbitMQ │
   └─────────────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────────────┐
   │ Rider Service Consumes Event        │
   │ → Find nearest available rider      │
   │ → Geospatial query (2D sphere)      │
   │ → Assign order to rider             │
   └─────────────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────────────┐
   │ Socket.io Broadcasts to Rider       │
   │ Event: "delivery:assigned"          │
   │ Rider gets delivery details         │
   └─────────────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────────────┐
   │ Rider Picks Up Order                │
   │ - Socket emit: "location:update"    │
   │ - Customer sees live location       │
   │ - Order status: "picked_up"         │
   └─────────────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────────────┐
   │ Rider Delivers Order                │
   │ - Socket emit: "order:delivered"    │
   │ - Confirmation from customer        │
   │ - Order status: "delivered"         │
   │ - Rider gets payment                │
   └─────────────────────────────────────┘
```

### 3.2 Real-Time Location Tracking Flow

```
Rider's Mobile App (GPS)
        │
        ▼
┌──────────────────────────┐
│ Socket Emit              │
│ 'rider:location_update'  │
│ {latitude, longitude}    │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Realtime Service         │
│ Receives location update │
│ Validates rider          │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Broadcast to Order Room  │
│ io.to(`order:${orderId}`)│
│ .emit('rider:location')  │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Customer React App       │
│ Updates Leaflet Map      │
│ Real-time marker update  │
└──────────────────────────┘
```

### 3.3 RabbitMQ Event Flow

```
Event Types:
─────────────

1. "order_placed"
   ├─ Published by: Restaurant Service (after successful payment)
   ├─ Consumed by: Realtime Service (broadcast to restaurant)
   └─ Consumed by: Admin Service (analytics)

2. "order_ready"
   ├─ Published by: Restaurant Service (when food is ready)
   ├─ Consumed by: Rider Service (assign rider)
   └─ Consumed by: Realtime Service (notify rider)

3. "payment_completed"
   ├─ Published by: Restaurant Service (after Stripe confirms)
   ├─ Consumed by: Rider Service (update availability)
   └─ Consumed by: Admin Service (revenue tracking)

4. "order_delivered"
   ├─ Published by: Rider Service (after delivery)
   ├─ Consumed by: Restaurant Service (update stats)
   └─ Consumed by: Admin Service (analytics)

Flow:
──────
Restaurant Service
      ↓
RabbitMQ Exchange
      ├─→ Queue: order_notifications
      │   (Realtime Service consumer)
      │
      ├─→ Queue: order_analytics
      │   (Admin Service consumer)
      │
      └─→ Queue: rider_assignments
          (Rider Service consumer)
```

---

## 4. AUTHENTICATION & AUTHORIZATION

### 4.1 Authentication Flow

```
┌─────────────────────────┐
│ User Clicks "Login"     │
│ (React Frontend)        │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Google OAuth Window          │
│ User grants permission       │
│ Returns authorization code   │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Frontend sends code to Auth  │
│ POST /api/auth/google        │
│ {code: "auth_code"}          │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Auth Service                 │
│ 1. Exchange code for token   │
│ 2. Fetch user info from Google
│ 3. Find/create user in DB    │
│ 4. Generate JWT              │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Return JWT Token             │
│ {                            │
│   token: "eyJhbGc...",       │
│   user: {_id, name, email}   │
│ }                            │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Frontend stores in localStorage
│ localStorage.setItem("token", jwt)
│ Redirects to SelectRole page │
└──────────────────────────────┘
```

### 4.2 JWT Token Structure

```typescript
Token Payload:
{
  user: {
    _id: "ObjectId",
    name: "John Doe",
    email: "john@example.com",
    image: "url",
    role: null/undefined  // Set after role selection
  },
  iat: 1234567890,  // Issued at
  exp: 1234567890   // Expires in 15 days
}
```

### 4.3 Authorization (RBAC)

```typescript
// Roles
enum Role {
  CUSTOMER = "customer",
  RIDER = "rider", 
  SELLER = "seller",
  ADMIN = "admin"
}

// Role-Based Route Protection (Frontend)
<ProtectedRoute 
  element={<RiderDashboard />} 
  requiredRole="rider" 
/>

// Backend Middleware
export const isAuth = (req: AuthenticatedRequest, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({error: "No token"});
        
        const decoded = jwt.verify(token, process.env.JWT_SEC);
        req.user = decoded.user;
        
        // Check role
        if (!["customer", "rider", "seller"].includes(req.user.role)) {
            return res.status(403).json({error: "Invalid role"});
        }
        
        next();
    } catch (error) {
        res.status(401).json({error: "Invalid token"});
    }
};
```

---

## 5. STATE MANAGEMENT (Frontend)

### 5.1 AppContext Structure

```typescript
interface AppContextType {
    // User State
    user: User | null;
    loading: boolean;
    isAuth: boolean;
    setUser: (user) => void;
    setIsAuth: (auth) => void;
    
    // Location State
    location: LocationData | null;      // {lat, lng, address}
    loadingLocation: boolean;
    city: string;
    
    // Cart State
    cart: ICart[];
    subtotal: number;
    quantity: number;
    fetchCart: () => Promise<void>;
    addToCart: (item) => void;
    removeFromCart: (itemId) => void;
    updateQuantity: (itemId, qty) => void;
}

// Context Usage
const {user, isAuth, cart, location} = useAppData();

// Effects
useEffect(() => {
    fetchUser();           // On mount
    fetchCart();           // When auth changes
    getCurrentLocation();  // Get user's GPS
}, [isAuth]);
```

### 5.2 SocketContext Structure

```typescript
interface SocketContextType {
    socket: Socket | null;
}

// Socket Events
socket.on("order:accepted", (data) => {
    // Update UI
    updateOrderStatus("accepted");
});

socket.on("rider:location", (data) => {
    // Update map marker
    updateRiderLocation(data.latitude, data.longitude);
});

socket.on("notification:new", (data) => {
    // Show toast notification
    toast.success(data.message);
});
```

---

## 6. DATABASE SCHEMA RELATIONSHIPS

```
User Collection
├─ _id (Primary Key)
├─ email (Unique)
├─ role (Enum: customer, rider, seller)
│
├─ Referenced by:
│  ├─ Restaurant.ownerId
│  ├─ Order.userId
│  ├─ Rider.userId
│  └─ Cart.userId
│
└─ Indexes:
   ├─ email (unique)
   └─ role (for querying by role)


Restaurant Collection
├─ _id (Primary Key)
├─ ownerId (FK to User)
├─ autoLocation
│  ├─ type: "Point" (GeoJSON)
│  ├─ coordinates: [lng, lat]
│  └─ 2dsphere Index for proximity queries
│
├─ Referenced by:
│  ├─ MenuItem.restaurantId
│  ├─ Order.restaurantId
│  └─ Cart.restaurantId
│
└─ Indexes:
   ├─ ownerId
   ├─ autoLocation (2dsphere)
   └─ name (text search)


MenuItem Collection
├─ _id (Primary Key)
├─ restaurantId (FK to Restaurant)
├─ category
├─ price
│
├─ Referenced by:
│  ├─ Cart.items[].itemId
│  └─ Order.items[].itemId
│
└─ Indexes:
   ├─ restaurantId
   └─ category


Cart Collection
├─ _id (Primary Key)
├─ userId (FK to User)
├─ restaurantId (FK to Restaurant)
├─ items[]: {
│   itemId (FK to MenuItem)
│   quantity
│   price
│ }
├─ subtotal
│
└─ TTL: 7 days (auto-delete)


Order Collection
├─ _id (Primary Key)
├─ userId (FK to User)
├─ restaurantId (FK to Restaurant)
├─ riderId (FK to Rider, nullable)
├─ addressId (FK to Address)
├─ items[]: {
│   itemId (FK to MenuItem)
│   quantity
│ }
├─ status (State machine)
├─ paymentStatus
│
└─ TTL: For cancelled/old orders


Address Collection
├─ _id (Primary Key)
├─ userId (FK to User)
├─ location (GeoJSON Point)
├─ formattedAddress
├─ type (home, work, other)
│
└─ Indexes:
   ├─ userId
   └─ location


Rider Collection
├─ _id (Primary Key)
├─ userId (FK to User)
├─ currentLocation (GeoJSON Point with 2dsphere index)
├─ isAvailable (Boolean)
├─ rating (Number)
├─ currentAssignments[] (Active delivery IDs)
│
└─ Indexes:
   ├─ userId
   ├─ currentLocation (2dsphere)
   └─ isAvailable
```

---

## 7. ERROR HANDLING & LOGGING

### 7.1 Global Error Handler

```typescript
// TryCatch Middleware
export const TryCatch = (fn: Function) => {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        } catch (error: any) {
            console.error("Error:", error.message);
            
            // Handle different error types
            if (error.name === "ValidationError") {
                return res.status(400).json({error: "Invalid input"});
            }
            if (error.name === "CastError") {
                return res.status(400).json({error: "Invalid ID format"});
            }
            if (error.name === "MongoServerError" && error.code === 11000) {
                return res.status(409).json({error: "Duplicate entry"});
            }
            
            res.status(500).json({error: "Internal server error"});
        }
    };
};
```

### 7.2 Structured Logging

```typescript
// Log structure
{
  timestamp: "2024-01-15T10:30:00Z",
  level: "INFO" | "ERROR" | "WARN",
  service: "restaurant-service",
  requestId: "req-123",
  userId: "user-456",
  message: "Order created successfully",
  metadata: {
    orderId: "order-789",
    amount: 450,
    duration: 234  // ms
  }
}
```

---

## 8. MONITORING & OBSERVABILITY

### 8.1 Prometheus Metrics

```typescript
// Metrics defined in Restaurant Service

// Counter: Total HTTP requests
http_requests_total {
  method: "POST",
  route: "/api/order",
  status: 200
}

// Histogram: Request duration
http_request_duration_ms {
  method: "POST",
  route: "/api/order",
  status: 200,
  value: 234  // milliseconds
}

// Custom: Orders created
orders_created_total: 1543

// Custom: Payment success rate
payment_success_rate: 0.98
```

### 8.2 Grafana Dashboard

```
Dashboard Views:
┌─────────────────────────────────────┐
│ Service Health                      │
│ ├─ CPU Usage                        │
│ ├─ Memory Usage                     │
│ ├─ Request Latency (p50, p95, p99)  │
│ └─ Error Rate                       │
├─────────────────────────────────────┤
│ Business Metrics                    │
│ ├─ Orders per minute                │
│ ├─ Payment success rate             │
│ ├─ Average delivery time            │
│ └─ Customer satisfaction            │
├─────────────────────────────────────┤
│ Database Metrics                    │
│ ├─ MongoDB query latency            │
│ ├─ Connection pool usage            │
│ └─ Document count                   │
└─────────────────────────────────────┘
```

---

## 9. DEPLOYMENT ARCHITECTURE

### 9.1 Docker Containerization

```dockerfile
# Each service has similar structure
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src ./src
COPY tsconfig.json ./
RUN npm run build

EXPOSE ${PORT}
CMD ["npm", "start"]
```

### 9.2 Docker Compose (Local Development)

```yaml
version: "3.8"

services:
  auth:
    build: ./services/auth
    ports: ["5000:5000"]
    environment:
      - MONGO_URI=mongodb://mongo:27017
      - JWT_SEC=secret
    depends_on:
      - mongo

  restaurant:
    build: ./services/restaurant
    ports: ["5001:5001"]
    depends_on:
      - mongo
      - rabbitmq

  realtime:
    build: ./services/realtime
    ports: ["5004:5004"]
    depends_on:
      - auth

  rider:
    build: ./services/rider
    ports: ["5002:5002"]
    depends_on:
      - mongo
      - rabbitmq

  mongo:
    image: mongo:latest
    ports: ["27017:27017"]
    volumes:
      - mongo-data:/data/db

  rabbitmq:
    image: rabbitmq:3.12-management
    ports: ["5672:5672", "15672:15672"]

  prometheus:
    image: prom/prometheus
    ports: ["9090:9090"]
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports: ["3000:3000"]
    depends_on:
      - prometheus

volumes:
  mongo-data:
```

### 9.3 Production Deployment (Kubernetes/Cloud)

```
┌─────────────────────────────────────┐
│       Load Balancer (Nginx)         │
│   (Distributes traffic)             │
└────────────────┬────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼───┐   ┌────▼───┐   ┌──▼────┐
│Auth   │   │Restaurant
Realtime
│   │   │Restaurant  │   │Rider  │
└───┬───┘   └────┬────┘   └──┬────┘
    │            │            │
    └────────────┼────────────┘
                 │
    ┌────────────▼────────────┐
    │   Managed Database      │
    │   (MongoDB Atlas/AWS)   │
    └────────────────────────┘
                 
    ┌────────────────────────┐
    │  Message Queue         │
    │  (AWS SQS / RabbitMQ)  │
    └────────────────────────┘
```

---

## 10. SECURITY CONSIDERATIONS

```
✅ Authentication
   ├─ JWT with 15-day expiry
   ├─ Google OAuth 2.0
   ├─ Secure token storage (localStorage)
   └─ HTTPS only in production

✅ Authorization
   ├─ RBAC (Role-Based Access Control)
   ├─ Route-level protection
   ├─ Resource-level authorization
   └─ Middleware-based checks

✅ Data Protection
   ├─ MongoDB encryption at rest
   ├─ HTTPS/TLS for transit
   ├─ Password hashing (bcrypt)
   └─ Sensitive data masking

✅ Input Validation
   ├─ Request body validation
   ├─ Schema validation
   ├─ SQL injection prevention (Mongoose)
   └─ XSS protection

✅ API Security
   ├─ CORS configuration
   ├─ Rate limiting
   ├─ Request size limits
   └─ API versioning

✅ Infrastructure
   ├─ Environment variable protection
   ├─ Secrets management
   ├─ Docker image scanning
   └─ Network isolation
```

---

## 11. SCALABILITY STRATEGY

```
Horizontal Scaling:
──────────────────
┌─────────────────┐
│ Load Balancer   │
└────────┬────────┘
         │
    ┌────┼────┐
    │    │    │
┌───▼─┐ │ ┌──▼──┐
│ Pod1│─┼─│ Pod2│
└─────┘ │ └──┬──┘
        │    │
      ┌─▼────▼─┐
      │ Pod3   │
      └────────┘

Vertical Scaling:
────────────────
Increase resources (CPU/Memory) per service

Database Sharding:
─────────────────
Orders by date ranges
Riders by geographic regions
Restaurants by city

Caching Strategy:
────────────────
├─ Redis for session data
├─ Redis for cart data
├─ CDN for static assets
└─ Application-level caching
```

---

## 12. PERFORMANCE OPTIMIZATION

```
Frontend:
─────────
✅ Code splitting with Vite
✅ Lazy loading components
✅ Image optimization
✅ CSS minification

Backend:
────────
✅ Database indexing
   - Index: restaurant location (2dsphere)
   - Index: userId in all collections
   - Compound indexes for common queries

✅ Connection pooling
   ├─ MongoDB connection pool
   └─ RabbitMQ connection pooling

✅ Caching
   ├─ Restaurant list caching
   ├─ Menu items caching
   └─ User profile caching

✅ Query Optimization
   ├─ Pagination for large datasets
   ├─ Select specific fields
   ├─ Avoid N+1 queries
   └─ Geospatial query optimization

Real-time:
──────────
✅ Socket.io namespace optimization
✅ Room-based broadcasting (not global)
✅ Compression for large events
✅ Connection persistence
```

---

## 13. TECHNOLOGY COMPARISON

### Why Microservices?

| Aspect | Monolithic | Microservices |
|--------|-----------|--------------|
| Scalability | ❌ All-or-nothing | ✅ Independent scaling |
| Deployment | ⚠️ Full redeploy | ✅ Service-level deploy |
| Development | ❌ Coordination overhead | ✅ Independent teams |
| Debugging | ✅ Easier | ⚠️ Distributed debugging |
| Complexity | ✅ Simple | ❌ Higher operational overhead |

### Why Socket.io for Real-time?

| Feature | Polling | WebSocket | Socket.io |
|---------|---------|-----------|-----------|
| Latency | High | Low | Low |
| Server Load | High | Low | Low |
| Fallback | ❌ | ⚠️ | ✅ |
| Auto-reconnect | ❌ | ❌ | ✅ |
| Events | ❌ | Basic | ✅ Rich |

### Why RabbitMQ?

| Feature | Database Triggers | Kafka | RabbitMQ |
|---------|------------------|-------|----------|
| Latency | High | Low | Low |
| Delivery Guarantee | ⚠️ | ✅ | ✅ |
| Complexity | Low | High | Medium |
| Use Case | Simple | Streaming | Task queues |

---

## 14. KEY TAKEAWAYS

```
Architecture Highlights:
───────────────────────

1. 🏗️  Microservices Design
   - 6 independent services
   - Clear separation of concerns
   - Independent scaling & deployment

2. 🔄 Event-Driven
   - RabbitMQ for asynchronous processing
   - Pub-Sub pattern for decoupling
   - Eventual consistency

3. 📡 Real-time Communication
   - Socket.io for live updates
   - Room-based broadcasting
   - Authenticated connections

4. 🗺️  Geospatial Features
   - MongoDB 2DSphere indexes
   - Distance calculations
   - Proximity queries for rider assignment

5. 💳 Payment Integration
   - Stripe for secure payments
   - Server-side verification
   - Transaction logging

6. 👁️  Observable
   - Prometheus metrics
   - Grafana dashboards
   - Structured logging

7. 🔐 Security First
   - JWT authentication
   - Role-based authorization
   - Data encryption

8. ⚡ Performance
   - Database indexing
   - Connection pooling
   - Intelligent caching
   - Optimized queries
```

---

## Conclusion

This is a **production-ready, scalable food delivery system** with:
- ✅ Clean microservices architecture
- ✅ Real-time communication capabilities
- ✅ Complete order lifecycle management
- ✅ Advanced location tracking
- ✅ Secure payment processing
- ✅ Observable and monitorable
- ✅ Easily deployable with Docker

---

*Architecture Document - Updated: 2026-06-09*
*For questions about specific components, refer to service-specific documentation*
