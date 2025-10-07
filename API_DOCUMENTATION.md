# API Documentation - Visionyze Backend

## 🚀 Quick Start

### 1. Setup Environment
```bash
# Copy environment variables
cp .env.example .env
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start with Docker (Recommended)
```bash
# Start all services (PostgreSQL, Redis, API)
docker compose up --build

# The API will be available at http://localhost:3001
```

### 4. Local Development (Alternative)
```bash
# Start PostgreSQL and Redis with Docker
docker compose up db redis

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run seed

# Start development server
npm run dev
```

---

## 📚 API Endpoints

### 🔐 Authentication

#### Register
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

# Response 201
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "role": "USER",
    "createdAt": "..."
  }
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

# Response 200
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "role": "USER"
  }
}
```

### 🛍️ Products

#### Get Products (Public)
```bash
GET /products?search=notebook&page=1&limit=10

# Response 200
{
  "data": [
    {
      "id": "...",
      "name": "Notebook",
      "price_MAD": 1299,
      "stock": 100,
      "active": true,
      "createdAt": "..."
    }
  ],
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

#### Create Product (Admin Only)
```bash
POST /products
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Laptop",
  "price_MAD": 99999,
  "stock": 50,
  "active": true
}

# Response 201
{
  "id": "...",
  "name": "Laptop",
  "price_MAD": 99999,
  "stock": 50,
  "active": true,
  "createdAt": "..."
}
```

#### Update Product (Admin Only)
```bash
PATCH /products/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "price_MAD": 89999,
  "stock": 45
}

# Response 200
{
  "id": "...",
  "name": "Laptop",
  "price_MAD": 89999,
  "stock": 45,
  "active": true,
  "createdAt": "..."
}
```

#### Delete Product (Admin Only)
```bash
DELETE /products/{id}
Authorization: Bearer {token}

# Response 204 No Content
```

### 🧾 Orders

#### Create Order (Authenticated)
```bash
POST /orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    {
      "productId": "...",
      "qty": 2
    },
    {
      "productId": "...",
      "qty": 1
    }
  ]
}

# Response 201
{
  "id": "...",
  "userId": "...",
  "total_MAD": 2797,
  "status": "PENDING",
  "createdAt": "...",
  "items": [
    {
      "id": "...",
      "productId": "...",
      "qty": 2,
      "unit_price_MAD": 1299,
      "product": { ... }
    }
  ]
}
```

#### Get Order (Owner or Admin)
```bash
GET /orders/{id}
Authorization: Bearer {token}

# Response 200
{
  "id": "...",
  "userId": "...",
  "total_MAD": 2797,
  "status": "PENDING",
  "createdAt": "...",
  "items": [ ... ],
  "user": { ... }
}
```

#### Pay Order (Owner or Admin)
```bash
POST /orders/{id}/pay
Authorization: Bearer {token}

# Response 200
{
  "id": "...",
  "userId": "...",
  "total_MAD": 2797,
  "status": "PAID",
  "createdAt": "...",
  "items": [ ... ]
}
```

### 📊 Admin Metrics

#### Get Metrics (Admin Only)
```bash
GET /admin/metrics
Authorization: Bearer {token}

# Response 200
{
  "totalUsers": 42,
  "ordersLast7Days": 15,
  "revenueLast7Days": 150000
}
```

---

## 🧪 Testing Examples

### Test Flow
```bash
# 1. Health check
curl http://localhost:3001/health

# 2. Register a user
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# 3. Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Save the token from response

# 4. Get products
curl http://localhost:3001/products

# 5. Create an order
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"items":[{"productId":"PRODUCT_ID","qty":1}]}'

# 6. Pay the order
curl -X POST http://localhost:3001/orders/ORDER_ID/pay \
  -H "Authorization: Bearer YOUR_TOKEN"

# Admin only - Login as admin
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Admin - Create product
curl -X POST http://localhost:3001/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"name":"New Product","price_MAD":5000,"stock":100}'

# Admin - Get metrics
curl http://localhost:3001/admin/metrics \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 🏗️ Architecture

### Project Structure
```
src/
├── index.ts                 # Application entry point
├── env.ts                   # Environment configuration
├── prisma.ts                # Prisma client instance
├── routes.ts                # Routes registration
├── seed.ts                  # Database seeding
├── types/
│   └── fastify.d.ts        # TypeScript declarations
├── schemas/
│   ├── auth.schema.ts      # Auth validation schemas
│   ├── product.schema.ts   # Product validation schemas
│   └── order.schema.ts     # Order validation schemas
├── services/
│   ├── auth.service.ts     # Authentication logic
│   ├── product.service.ts  # Product logic + Redis cache
│   ├── order.service.ts    # Order logic + transactions
│   └── metrics.service.ts  # Admin metrics logic
├── routes/
│   ├── auth.routes.ts      # Auth endpoints
│   ├── product.routes.ts   # Product endpoints
│   ├── order.routes.ts     # Order endpoints
│   └── admin.routes.ts     # Admin endpoints
└── middlewares/
    ├── auth.middleware.ts  # JWT verification
    └── admin.middleware.ts # Admin role guard
```

### Key Features Implemented

✅ **Authentication**
- User registration with password hashing (bcrypt)
- JWT-based authentication (7-day expiration)
- Protected routes middleware
- Admin role-based access control

✅ **Products**
- Paginated product listing with search
- Redis caching (60s TTL)
- Cache invalidation on mutations
- Admin-only create/update/delete

✅ **Orders**
- Order creation with stock validation
- Prisma transactions for data consistency
- Order payment with stock decrement
- Owner/Admin authorization

✅ **Admin Metrics**
- Total users count
- Orders in last 7 days
- Revenue in last 7 days (paid orders only)

✅ **Quality**
- Zod validation on all inputs
- Proper error handling and logging
- Type-safe TypeScript
- Clean architecture (services, routes, middleware)

---

## 🛡️ Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT tokens with expiration
- Protected routes with authentication
- Role-based access control (RBAC)
- Input validation with Zod
- Rate limiting (100 requests per 15 minutes)
- CORS enabled
- SQL injection protection (Prisma ORM)

---

## 🔧 Environment Variables

```bash
PORT=3001                     # Server port
JWT_SECRET=your_secret_key    # JWT signing secret
DATABASE_URL=postgresql://... # PostgreSQL connection string
REDIS_URL=redis://...         # Redis connection string
```

---

## 📦 Default Seed Data

The database comes with:
- **Admin user**: `admin@example.com` / `admin123`
- **Products**:
  - Notebook: 12.99€ (100 in stock)
  - Pen: 1.99€ (500 in stock)
  - Backpack: 49.99€ (25 in stock)

---

## 🚨 Error Handling

All endpoints return structured error responses:

```json
{
  "error": "Error Type",
  "message": "Human-readable message",
  "details": [] // Optional validation errors
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `204` - No Content
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (e.g., email already exists)
- `500` - Internal Server Error

---

## 💡 Implementation Notes

### Redis Caching
- Products list is cached with query parameters in the key
- Cache TTL: 60 seconds
- Automatic invalidation on create/update/delete operations
- Cache keys format: `products:search={query}&page={p}&limit={l}`

### Transactions
- Order creation uses Prisma transactions to ensure data consistency
- Payment processing uses transactions to update order status and decrement stock atomically
- Automatic rollback on any error during transaction

### Authorization
- Orders can only be viewed by the owner or admin users
- Orders can only be paid by the owner or admin users
- Product mutations require admin role
- Metrics endpoint requires admin role

---

## 🎯 Technical Highlights

1. **Clean Architecture**: Separation of concerns (routes, services, schemas)
2. **Type Safety**: Strict TypeScript with no `any` types
3. **Validation**: Zod schemas for all inputs with detailed error messages
4. **Caching**: Redis integration for performance optimization
5. **Transactions**: Atomic operations for critical business logic
6. **Security**: JWT, password hashing, RBAC, rate limiting
7. **Logging**: Structured logging with Pino
8. **Error Handling**: Comprehensive error handling with proper HTTP status codes
9. **Docker**: Fully containerized with Docker Compose
10. **Best Practices**: Following Fastify and Node.js conventions
