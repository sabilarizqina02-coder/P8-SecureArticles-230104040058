# 📘 Secure Articles API

## Praktikum 8 – Web Service Engineering

**Nama** : Sabila Rizqina Majid  
**NIM** : 230104040058  
**Mata Kuliah** : Web Service Engineering  
**Praktikum** : 8 – Authentication, Authorization, RBAC, Hardening  
**Dosen Pengampu** : Bapak Muhayat, S.Ag., M.I.T

---

## 🔥 Deskripsi Project

Secure Articles API adalah RESTful API yang menerapkan:

- JWT Authentication (Access Token & Refresh Token)
- Authorization & RBAC (User / Admin)
- CRUD Articles dengan ownership & role check
- Validasi input (Joi)
- Security Hardening (Helmet, CORS, Rate Limiting)
- Observability (Logging Pino + Correlation ID)
- OpenAPI (Swagger) Documentation

Project ini dibuat sesuai **Modul Praktikum 8 Web Service Engineering**.

---

## 🧱 Tech Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Joi Validation
- Helmet
- CORS
- express-rate-limit
- Pino Logger
- Swagger UI

---

## 📁 Struktur Folder

```

src/
├── app.js
├── server.js
├── config/
│   ├── db.js
│   └── env.js
├── controllers/
│   ├── auth.controller.js
│   ├── articles.controller.js
│   └── system.controller.js
├── repositories/
│   ├── users.repo.js
│   └── articles.repo.js
├── services/
│   ├── auth.service.js
│   └── articles.service.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   ├── validate.middleware.js
│   ├── rateLimit.middleware.js
│   ├── error.middleware.js
│   └── notFound.middleware.js
├── utils/
│   ├── jwt.js
│   ├── logger.js
│   └── response.js
├── docs/
│   └── openapi.yaml

```

---

## ⚙️ Instalasi & Setup

### 1️⃣ Install Dependencies

```bash
npm install express mongoose jsonwebtoken bcryptjs joi helmet cors express-rate-limit pino pino-http swagger-ui-express yamljs dotenv
```

### 2️⃣ Konfigurasi Environment (`.env`)

```env
NODE_ENV=development
PORT=3000

DB_URI=mongodb+srv://wse_230104040058:Ahss0231_@cluster0.ujlqscp.mongodb.net/?appName=Cluster0
LOG_LEVEL=debug

JWT_ACCESS_SECRET=supersecret_access_123
JWT_REFRESH_SECRET=supersecret_refresh_123
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

```

---

## ▶️ Menjalankan Aplikasi

```bash
npm run dev
```

Server berjalan di:

```
http://localhost:3000
```

---

## 🔐 AUTH ENDPOINTS

### Register User

```
POST /api/auth/register
```

Body:

```json
{
  "name": "Admin",
  "email": "admin@gmail.com",
  "password": "123456",
  "role": "admin"
}
```

Response: `201 Created`

---

### Login

```
POST /api/auth/login
```

Body:

```json
{
  "email": "admin@gmail.com",
  "password": "123456"
}
```

Response:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": { "id": "...", "email": "...", "role": "admin" }
}
```

---

### Refresh Token

```
POST /api/auth/refresh
```

Body:

```json
{
  "refreshToken": "..."
}
```

---

### Logout

```
POST /api/auth/logout
```

Header:

```
Authorization: Bearer <access_token>
```

---

### Get Profile

```
GET /api/auth/me
```

Header:

```
Authorization: Bearer <access_token>
```

---

## 📰 ARTICLES ENDPOINTS (CRUD + RBAC)

### Get Articles (Paging, Filter, Search, Sort)

```
GET /api/articles
```

Query:

```
?page=1
&limit=5
&status=published
&tag=wse
&q=hello
&sortBy=title
&order=asc
```

---

### Create Article (Login Required)

```
POST /api/articles
```

Header:

```
Authorization: Bearer <access_token>
```

Body:

```json
{
  "title": "Artikel Pertama",
  "content": "Belajar MongoDB Atlas untuk Praktikum 8",
  "tags": ["wse", "articles"],
  "status": "published"
}
```

Response: `201 Created`

---

### Update Article (Owner / Admin)

```
PUT /api/articles/:id
```

---

### Delete Article (Admin Only)

```
DELETE /api/articles/:id
```

---

## 🛡️ Security & Hardening

- Helmet → HTTP Security Headers
- CORS → Cross Origin Protection
- Rate Limit → 60 request / menit
- JWT Validation
- Role-Based Access Control
- Ownership Validation (Author / Admin)

---

## 📊 Observability

- Logging menggunakan **Pino**
- Correlation ID otomatis per request
- Contoh log:

```
INFO request completed
cid: 4ff1cada-4802-491d-b99d-b7eba63beda3
statusCode: 201
```

---

## 🧪 Testing Checklist

- [x] Register user
- [x] Login user
- [x] Refresh token
- [x] Logout
- [x] Get profile
- [x] CRUD articles
- [x] Paging, filter, search, sorting
- [x] RBAC (user vs admin)
- [x] Rate limit aktif (spam > 60 → blocked)
- [x] Duplicate slug → 409 Conflict
- [x] Validation error → 422

---

## 📚 API Documentation (Swagger)

```
GET /docs
```

Swagger UI tersedia di:

```
http://localhost:3000/docs
```

---

## ✅ Kesimpulan

Project ini berhasil diimplementasikan
