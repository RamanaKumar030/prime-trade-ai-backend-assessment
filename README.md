# PrimeTrade Scalable REST API Assignment

A production-style full-stack assignment for a Backend Developer Intern role.

## What this project includes

- FastAPI backend with API versioning: `/api/v1`
- JWT authentication with password hashing
- Role-based access control: `user` and `admin`
- CRUD APIs for products
- PostgreSQL database support with SQLAlchemy ORM
- Input validation, centralized error handling, and secure config
- Swagger API docs at `/docs`
- Basic React + TypeScript frontend for register, login, dashboard, and product CRUD
- Docker Compose for backend + frontend + Postgres
- Postman collection and scalability note

## Project Structure

```txt
primetrade-scalable-api/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/       # Auth, users, products routes
│   │   ├── core/                   # Config, security, RBAC
│   │   ├── db/                     # Database session/init
│   │   ├── models/                 # SQLAlchemy models
│   │   ├── schemas/                # Pydantic schemas
│   │   ├── services/               # Business logic
│   │   └── main.py                 # FastAPI app
│   ├── tests/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                    # Axios client
│   │   ├── components/             # Navbar, ProtectedRoute
│   │   ├── pages/                  # Login, Register, Dashboard
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── postman_collection.json
│   └── SCALABILITY_NOTE.md
└── docker-compose.yml
```

## Run locally without Docker

### 1. Backend

File/folder location: `primetrade-scalable-api/backend`

```bash
cd backend
python -m venv venv
# Windows PowerShell
venv\Scripts\activate
# Git Bash / Mac / Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # Mac/Linux

uvicorn app.main:app --reload
```

Backend runs at:

```txt
http://127.0.0.1:8000
```

Swagger docs:

```txt
http://127.0.0.1:8000/docs
```

### 2. Frontend

File/folder location: `primetrade-scalable-api/frontend`

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

## Run with Docker

File/folder location: `primetrade-scalable-api`

```bash
docker compose up --build
```

Services:

```txt
Backend:  http://localhost:8000
Frontend: http://localhost:5173
Postgres: localhost:5432
```

## Default API Flow

1. Register user: `POST /api/v1/auth/register`
2. Login user: `POST /api/v1/auth/login`
3. Copy JWT access token
4. Use token in Authorization header:

```txt
Authorization: Bearer <token>
```

5. Create/read/update/delete products using `/api/v1/products`

## Roles

### User

- Can register and login
- Can view products
- Can create products
- Can update/delete only products they created

### Admin

- Can view all users
- Can view all products
- Can update/delete any product

To make someone admin, update the `role` field in DB from `user` to `admin`.

## Security Features

- Passwords hashed using bcrypt
- JWT signed with configurable secret key
- Role-based route protection
- Pydantic request validation
- CORS protection
- Centralized error responses
- No secrets committed; `.env.example` only

## Submission Checklist

- GitHub repo uploaded
- README included
- Backend runs successfully
- Frontend connects to backend
- Swagger docs available
- Postman collection included
- Scalability note included
