# Support Ticket Management System — Backend

A REST API for managing customer support tickets with customer and agent roles. The backend is built with Node.js, Express, MySQL, JWT authentication, and role-based route access.

## Features

- User registration and login endpoints
- Password hashing with bcrypt
- JWT-based authentication for protected routes
- Customer and agent roles
- Ticket creation, listing, retrieval, updating, and deletion
- Ticket filtering by status, priority, assignee, customer, and search text
- Ticket comments and conversation history
- MySQL connection pooling
- Centralized not-found and error-handling middleware

## Tech Stack

- Node.js
- Express.js
- MySQL
- mysql2
- JSON Web Tokens (jsonwebtoken)
- bcrypt
- dotenv
- CORS

## API Routes

Base URL for local development: `http://localhost:3000`

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/users` | Authenticated agent |
| GET | `/api/tickets` | Authenticated |
| GET | `/api/tickets/:id` | Authenticated |
| POST | `/api/tickets` | Customer |
| PATCH | `/api/tickets/:id` | Agent |
| DELETE | `/api/tickets/:id` | Agent |
| GET | `/api/comments/ticket/:ticketId` | Authenticated |
| POST | `/api/comments/ticket/:ticketId` | Authenticated |
| GET | `/api/health` | Public |

Ticket listing supports optional query parameters: `status`, `priority`, `assigned_to`, `user_id`, and `search`.

## Prerequisites

- Node.js and npm
- MySQL server

## Local Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/PulyalaAjay/Support-Ticket-Management-System.git
   cd Support-Ticket-Management-System
   npm install
   ```

2. Create the database and tables by running `database/schema.sql` in MySQL.

3. (Optional) Load sample records using `database/seed.sql`.

4. Create a `.env` file in the project root:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=support_ticket_db
   DB_PORT=3306
   JWT_SECRET=replace_with_a_random_secret_of_at_least_32_characters
   ```

   Use a private, randomly generated JWT secret of at least 32 characters. Do not commit real credentials or secrets.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Or start it without nodemon:

   ```bash
   npm start
   ```

6. Check the API health endpoint at `http://localhost:3000/api/health`.

## Database

The schema defines three main tables:

- `users` — customer and agent accounts
- `tickets` — ticket details, priority, status, and assignment
- `ticket_comments` — comments associated with tickets and users

## Project Structure

```text
config/        MySQL connection pool
controllers/   Request handlers
database/      SQL schema and seed data
middleware/    Authentication, role checks, and error handling
routes/        Authentication, users, tickets, and comments routes
utils/         Shared utility functions
server.js      Express application entry point
```

## Demo

No public API demo URL is currently documented. Run the API locally using the setup instructions above.

## Author

**Pulyala Ajay Kumar**

- GitHub: https://github.com/PulyalaAjay
- LinkedIn: https://www.linkedin.com/in/ajay-kumar-pulyala
- Portfolio: https://ajay-kumar-portfolio-phi.vercel.app
