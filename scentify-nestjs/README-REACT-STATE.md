# Scentify: React Components, State Management and Backend Integration

The React frontend in `client/` communicates with the existing NestJS REST API. NestJS uses TypeORM to read and write the PostgreSQL database. The existing backend controllers, services, entities and database configuration are retained.

## Frontend components
- `Header.jsx`: navigation, account actions and cart count.
- `ProductCard.jsx`: displays a database product and adds it to the cart.
- `CartPanel.jsx`: displays saved cart items, quantity controls and checkout action.
- `LoginModal.jsx`: sends login details to the backend.
- `SignupModal.jsx`: creates an account through the backend.
- `CheckoutPanel.jsx`: submits delivery address and phone to create an order.
- `StoreContext.jsx`: shared state and API operations.
- `services/api.js`: central fetch helper for API requests.

## API connections
- `GET /api/products`: load product records.
- `POST /api/users/signup`: create a customer account.
- `POST /api/users/login`: verify a customer account.
- `GET /api/cart/:userId`: load the customer's cart.
- `POST /api/cart/:userId/items`: add a product to the cart.
- `PUT /api/cart/:userId/items/:productId`: change quantity.
- `DELETE /api/cart/:userId/items/:productId`: remove a cart item.
- `POST /api/orders`: create an order from the customer's cart and delivery details.

## Run locally
1. Start PostgreSQL using Docker: `docker compose up -d`.
2. Copy `.env.example` to `.env`.
3. Install dependencies: `npm install`.
4. Start the NestJS backend: `npm run start:dev` (port 3000).
5. In a second terminal, start React: `npm run client:dev` (port 5173).
6. Open `http://localhost:5173`.

Vite proxies `/api` requests to `http://localhost:3000`, so the browser's React code can use relative `/api/...` paths during development. For a single-server build, run `npm run client:build`; Vite places the built React files in `public/`, which NestJS serves on port 3000.

## Important notes
- Sign-up and login responses contain the customer ID, name and email. The frontend stores this account object in browser localStorage for this classroom demo.
- Cart data and orders are stored through the backend in PostgreSQL, not only in React state.
- Checkout sends `{ userId, address, phone }` to the existing orders endpoint. The backend calculates the total, reduces stock and clears the customer's cart in a database transaction.
- This is an academic demo, not production-ready authentication. Add proper password hashing (bcrypt/Argon2), sessions/JWT and authorization before deployment.
