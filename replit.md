# Hostel Management System

## Overview

This is a comprehensive hostel management web application built with modern web technologies. The system provides a centralized platform for hostel administrators to efficiently manage room statuses, bookings, and monitor occupancy rates. The application features a React frontend with TypeScript, a Node.js/Express backend, and uses PostgreSQL as the database with Drizzle ORM for type-safe database operations.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Management**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: Simple token-based authentication
- **API Design**: RESTful API with structured error handling

### Development Environment
- **Package Manager**: npm with lockfile for consistent dependencies
- **Development Server**: Vite dev server with HMR
- **Build Process**: Vite for frontend, esbuild for backend bundling
- **Code Quality**: TypeScript strict mode with comprehensive type checking

## Key Components

### Database Schema
The application uses a simple but effective schema with two main entities:

1. **Users Table**
   - `id`: Serial primary key
   - `username`: Unique username for authentication
   - `password`: Simple password storage (production would use hashing)

2. **Rooms Table**
   - `id`: Serial primary key
   - `number`: Unique room number
   - `room_type`: Room classification ('Люкс' or 'Простая')
   - `beds_total`: Total bed capacity
   - `beds_taken`: Currently occupied beds
   - `is_paid`: Payment status flag
   - `check_in_date`: Guest check-in date
   - `check_in_time`: Guest check-in time
   - `days_booked`: Duration of booking

### API Endpoints
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **Room Management**: `/api/rooms` (CRUD operations)
- **Statistics**: `/api/stats` (occupancy and room statistics)

### Frontend Components
- **Dashboard**: Main application interface with tabbed navigation
- **Room Cards**: Visual representation of room status and details
- **Room Modal**: Form for creating and editing room information
- **Header**: Navigation and user interface
- **Sidebar**: Quick statistics and filtering options

## Data Flow

1. **Authentication Flow**
   - User credentials are validated against the database
   - Simple token-based authentication is used
   - User session is maintained in localStorage

2. **Room Management Flow**
   - Room data is fetched using React Query
   - CRUD operations are performed through REST API
   - Optimistic updates provide immediate UI feedback
   - Cache invalidation ensures data consistency

3. **Real-time Updates**
   - Statistics are automatically updated after room changes
   - React Query handles cache invalidation and refetching
   - UI components reactively update based on data changes

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, React Hook Form
- **TypeScript**: Full TypeScript support with strict typing
- **Vite**: Modern build tool with fast HMR
- **Express**: Web framework for Node.js backend

### Database and ORM
- **Drizzle ORM**: Type-safe database operations
- **Neon Database**: Serverless PostgreSQL provider
- **PostgreSQL**: Primary database system

### UI and Styling
- **Radix UI**: Comprehensive component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **shadcn/ui**: Pre-built component system

### Development Tools
- **TanStack Query**: Server state management
- **Zod**: Schema validation
- **Wouter**: Lightweight routing
- **date-fns**: Date manipulation utilities

## Deployment Strategy

### Production Build
- Frontend assets are built using Vite and output to `dist/public`
- Backend is bundled using esbuild for Node.js environment
- Both frontend and backend are served from the same Express server

### Environment Configuration
- Database connection via `DATABASE_URL` environment variable
- Neon Database provides serverless PostgreSQL hosting
- WebSocket support for database connections

### Development Workflow
- `npm run dev`: Starts development server with HMR
- `npm run build`: Creates production build
- `npm run start`: Runs production server
- `npm run db:push`: Pushes database schema changes

## Changelog

```
Changelog:
- July 03, 2025. Initial setup
- July 03, 2025. Major UI/UX improvements based on user feedback:
  * Added visual differentiation between room types (Люкс = gold gradient, Простая = blue gradient)
  * Implemented simplified check-in process with dedicated "Заселить" button for vacant rooms
  * Added "Total Available Beds" metric to sidebar statistics
  * Modified database schema to allow same room numbers for different types (unique constraint on number+type combination)
  * Renamed "Edit" button to "Управлять" for occupied rooms
  * Created separate CheckInModal with streamlined form for guest check-ins
- July 04, 2025. Mobile optimization for phone usage:
  * Responsive layout: sidebar stacks vertically on mobile, horizontal on desktop
  * Touch-friendly buttons with minimum 44px touch targets
  * Optimized text sizes (smaller on mobile, normal on desktop)
  * Grid layouts adapted for mobile (1-2 columns on mobile, 3-4 on desktop)
  * Improved spacing and padding for mobile screens
  * Modal dialogs optimized for mobile viewing
  * Added mobile-specific CSS optimizations
- July 04, 2025. Added checkout functionality and time tracking:
  * "Выселения сегодня" button works - filters rooms that checkout today
  * Added check-in time field to capture guest arrival time
  * Check-out time displays same as check-in time (guest leaves at same time)
  * Added visual feedback when viewing checkout today filter
  * Clear filter button to return to all rooms view
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```