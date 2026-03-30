# Expronix POS Backend

This is the Node.js backend for the Expronix POS system.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Auth**: JWT & Bcrypt

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Database Setup**:
   - Ensure PostgreSQL is installed and running.
   - Create a database named `expiry_pos`.
   - Run the initial schema:
     ```bash
     psql -U postgres -d expiry_pos -f schema.sql
     ```

3. **Configure Environment Variables**:
   - Update the `.env` file with your database credentials and JWT secret.

4. **Run the Server**:
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints
- `GET /api/health` - Health check (verifies DB connection)
- `GET /api/products` - List all products
- `POST /api/auth/login` - Authenticate user

## Directory Structure
- `index.js`: Main entry point
- `db.js`: Database connection pool
- `schema.sql`: Database schema definitions
- `routes/`: Express routes (to be implemented)
- `controllers/`: Request handlers (to be implemented)
- `models/`: Database models (to be implemented)
