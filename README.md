# Hostel System

This is a full-stack TypeScript application for managing a hostel. It includes a client-side application built with React and a server-side application built with Express.

## Project Structure

- `client/`: The client-side application.
- `server/`: The server-side application.
- `shared/`: Shared code between the client and server.

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Set up the database:**

   - This project uses a Neon serverless PostgreSQL database. You will need to create a database and get the connection string.
   - Set the `DATABASE_URL` environment variable to your database connection string.

3. **Run the application:**

   ```bash
   npm run dev
   ```

   This will start the development server for both the client and server.

## Usage

- The application will be available at `http://localhost:5000`.
- You can register a new user and log in.
- Once logged in, you can manage rooms, view statistics, and perform other hostel management tasks.
