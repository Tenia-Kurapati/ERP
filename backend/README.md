# 🏢 ERP Management System — Backend API

A complete, production-ready **Enterprise Resource Planning (ERP)** backend built with **Node.js**, **Express.js**, and **MongoDB**.

---

## 📁 Project Structure

```
ERP/
├── server.js                          # App entry point
├── .env                               # Environment variables
├── .env.example                       # Environment variable template
├── ERP_API_Postman_Collection.json    # Postman collection
├── __tests__/                         # Jest unit tests
│   ├── auth.test.js
│   ├── product.test.js
│   └── middleware.test.js
└── src/
    ├── config/
    │   └── swagger.js                 # Swagger/OpenAPI config
    ├── models/
    │   ├── User.js
    │   ├── Product.js
    │   ├── Customer.js
    │   ├── Supplier.js
    │   ├── SalesOrder.js
    │   ├── PurchaseOrder.js
    │   ├── GRN.js
    │   └── Invoice.js
    ├── controllers/
    │   ├── authController.js
    │   ├── userController.js
    │   ├── productController.js
    │   ├── customerController.js
    │   ├── supplierController.js
    │   ├── salesOrderController.js
    │   ├── purchaseOrderController.js
    │   ├── grnController.js
    │   └── invoiceController.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── userRoutes.js
    │   ├── productRoutes.js
    │   ├── customerRoutes.js
    │   ├── supplierRoutes.js
    │   ├── salesOrderRoutes.js
    │   ├── purchaseOrderRoutes.js
    │   ├── grnRoutes.js
    │   └── invoiceRoutes.js
    └── middleware/
        ├── auth.js                    # JWT protect + role authorize
        ├── errorHandler.js            # Global error handler
        └── validate.js                # Joi input validation
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 4. Run the Server
```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Server runs on: **http://localhost:5000**  
API Docs: **http://localhost:5000/api/docs**

---

## 🔐 Authentication

All APIs use **JWT Bearer Token** authentication.

| Endpoint | Method | Access | Description |
|----------|--------|--------|-------------|
| `/api/register` | POST | Public | Register a new user |
| `/api/login` | POST | Public | Login and get JWT |
| `/api/me` | GET | Private | Get current user |

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "name": "...", "email": "...", "role": "admin" }
}
```

**Usage:** Add to all protected requests:
```
Authorization: Bearer <your_jwt_token>
```

---

## 👥 User Roles & Permissions

| Role | Access |
|------|--------|
| `admin` | Full access to everything |
| `sales` | Customers, Sales Orders, Invoices |
| `purchase` | Suppliers, Purchase Orders, GRN |
| `inventory` | Products (read/write), GRN |

---

## 📡 API Endpoints

### Users (Admin Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users (paginated, searchable) |
| GET | `/api/users/:id` | Get user by ID |
| PUT | `/api/users/:id` | Update user role/status |
| DELETE | `/api/users/:id` | Delete user |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | All roles | List products (`?search=`, `?lowStock=true`) |
| GET | `/api/products/:id` | All roles | Get product |
| POST | `/api/products` | admin, inventory | Create product |
| PUT | `/api/products/:id` | admin, inventory | Update product |
| DELETE | `/api/products/:id` | admin | Soft delete product |

### Customers
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/customers` | admin, sales | List customers |
| GET | `/api/customers/:id` | admin, sales | Get customer |
| POST | `/api/customers` | admin, sales | Create customer |
| PUT | `/api/customers/:id` | admin, sales | Update customer |
| DELETE | `/api/customers/:id` | admin | Soft delete |

### Suppliers
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/suppliers` | admin, purchase | List suppliers |
| POST | `/api/suppliers` | admin, purchase | Create supplier |
| PUT | `/api/suppliers/:id` | admin, purchase | Update supplier |
| DELETE | `/api/suppliers/:id` | admin | Soft delete |

### Sales Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/sales-orders` | admin, sales | List orders (`?status=pending`) |
| GET | `/api/sales-orders/:id` | admin, sales | Get order |
| POST | `/api/sales-orders` | admin, sales | Create order (validates stock) |
| PUT | `/api/sales-orders/:id` | admin, sales | Update status (auto deducts stock) |

**Status Flow:** `pending` → `confirmed` → `shipped` → `delivered` (or `cancelled`)

### Purchase Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/purchase-orders` | admin, purchase | List POs |
| POST | `/api/purchase-orders` | admin, purchase | Create PO |
| PUT | `/api/purchase-orders/:id` | admin, purchase | Update PO status |

**Status Flow:** `draft` → `ordered` → `partially_received` → `fully_received` (or `cancelled`)

### GRN (Goods Received Notes)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/grn` | admin, purchase, inventory | List GRNs |
| GET | `/api/grn/:id` | admin, purchase, inventory | Get GRN |
| POST | `/api/grn` | admin, purchase, inventory | Create GRN (auto-updates stock + PO status) |

> 📦 Creating a GRN automatically:
> - Increases product stock by received quantity
> - Updates received quantity on the Purchase Order
> - Changes PO status to `partially_received` or `fully_received`

### Invoices
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/invoices` | admin, sales | List invoices |
| GET | `/api/invoices/:id` | admin, sales | Get invoice |
| POST | `/api/invoices` | admin, sales | Create invoice from sales order |
| PUT | `/api/invoices/:id` | admin, sales | Update invoice (mark paid, etc.) |

---

## 🔍 Query Parameters (Pagination & Filtering)

All list endpoints support:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 10 | Items per page (max 100) |
| `search` | string | - | Search term |
| `sort` | string | createdAt | Sort field |
| `order` | string | desc | `asc` or `desc` |
| `status` | string | - | Filter by status (orders) |

**Example:**
```
GET /api/products?page=2&limit=20&search=laptop&lowStock=true
GET /api/sales-orders?status=pending&sort=createdAt&order=asc
```

---

## 📚 API Documentation (Swagger)

Interactive Swagger UI is available at:
```
http://localhost:5000/api/docs
```

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

**Test Coverage:**
- Auth Controller (register, login, error cases)
- Product Controller (CRUD, pagination, soft delete)
- Auth Middleware (token validation, role authorization)

---

## 🌍 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/erp_system` |
| `JWT_SECRET` | JWT signing secret | *(must set)* |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `CLIENT_URL` | CORS allowed origin | `http://localhost:3000` |

---

## 🔒 Security Features

- **Helmet** — Secure HTTP headers
- **CORS** — Configurable origin control
- **bcryptjs** — Password hashing with salt rounds (12)
- **JWT** — Stateless authentication
- **Joi Validation** — Input sanitization on all endpoints
- **Role-based Authorization** — Granular access control
- **Soft Deletes** — Data preservation for audit trails
- **Global Error Handler** — No stack traces in production

---

## ☁️ Deployment

### Render (Recommended)
1. Push to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
5. Add environment variables in dashboard

### Heroku
```bash
heroku create erp-system-api
heroku config:set MONGO_URI=<your-atlas-uri> JWT_SECRET=<your-secret>
git push heroku main
```

---

## 📮 Postman Collection

Import `ERP_API_Postman_Collection.json` into Postman.

**Features:**
- All endpoints pre-configured
- Auto-saves JWT token after login
- Auto-saves resource IDs for chained requests
- Test scripts for key responses

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web framework |
| MongoDB | Database |
| Mongoose | ODM |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Joi | Input validation |
| Swagger UI | API documentation |
| Jest | Unit testing |
| Helmet | Security headers |
| Morgan | HTTP request logging |
| Nodemon | Dev hot reload |
