# Scentify E-commerce (NestJS + PostgreSQL)

This version replaces the project's JSON-file persistence with PostgreSQL. The original Scentify HTML/CSS/Bootstrap pages and API paths are retained.

## Requirements
- Node.js 20 or newer
- Docker Desktop (easy setup) OR PostgreSQL 15/16 installed locally

## Start PostgreSQL using Docker
1. Install and open Docker Desktop.
2. In this project folder run:
   ```bash
   docker compose up -d
   ```
   This creates PostgreSQL database `scentify_db`, user `scentify_user`, password `scentify_pass`.
3. Copy `.env.example` to `.env` (the defaults already match Docker Compose).
4. Install Node dependencies:
   ```bash
   npm install
   ```
5. Run the NestJS app:
   ```bash
   npm run start:dev
   ```
6. Visit http://localhost:3000

## Use an installed PostgreSQL instead
Create a database and user, then copy `.env.example` to `.env` and change PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE. The database must exist before starting NestJS.

## Database tables
- `products`: product name, price, description and stock
- `users`: customer profile and password hash
- `cart_items`: user/product/quantity; unique user-product pair
- `orders`: customer, shipping information, JSONB order item snapshot, total and status

TypeORM `synchronize: true` creates/updates tables automatically for this classroom project. Do not use synchronize in production; switch to migrations before deployment.

## Seed data
On first startup, if the `products` table is empty, NestJS inserts S1-S4 By Qamar sample products. Existing product records are not overwritten. No sample user is seeded; sign up through the website.

## Routes
- GET /api/products
- GET /api/products/:id
- POST /api/products
- PUT /api/products/:id
- DELETE /api/products/:id
- POST /api/users/signup
- POST /api/users/login
- GET /api/cart/:userId
- POST /api/cart/:userId/items
- PUT /api/cart/:userId/items/:productId
- DELETE /api/cart/:userId/items/:productId
- POST /api/orders
- GET /api/orders
- GET /api/orders/:id

## Important
This is an academic demo, not production-ready auth. SHA-256 password hashing is retained to minimize conceptual changes from the lab version; use bcrypt/Argon2, sessions/JWT, DTO validation and migrations before production. Protect admin CRUD routes in a real deployment.


## Docker and CI/CD
See [README-DOCKER-CICD.md](README-DOCKER-CICD.md) for Docker deployment and GitHub Actions instructions.
