# MindWell - Digital Psychological Intervention System

## Overview

MindWell is a comprehensive full-stack mental health support platform designed specifically for college students. The application provides AI-powered risk assessment, mood tracking, journaling, peer support, and crisis intervention features. It uses a modern tech stack with React/TypeScript frontend, Express.js backend, PostgreSQL database with Drizzle ORM, and integrates OpenAI for AI-powered mental health analysis and chatbot functionality.

The system supports multiple user roles (students, peer buddies, and admins) with role-based access controls and features gamification elements to encourage consistent engagement with mental wellness activities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with custom Tailwind CSS styling using shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with session-based authentication
- **Authentication**: Passport.js with local strategy, bcrypt-style password hashing using Node.js crypto
- **Session Management**: Express sessions with memory store (suitable for development, can be upgraded to Redis for production)
- **API Design**: RESTful API endpoints with role-based middleware protection

### Database Architecture
- **Database**: PostgreSQL with connection pooling via Neon serverless
- **ORM**: Drizzle ORM with code-first schema definition
- **Schema Design**: Normalized tables for users, moods, journal entries, assessments, risk assessments, resources, badges, and chat messages
- **Migration Strategy**: Drizzle Kit for schema migrations and database introspection

### AI Integration
- **Provider**: OpenAI GPT-5 API for AI-powered features
- **Sentiment Analysis**: Analyzes journal entries and chat messages for emotional sentiment and risk detection
- **Risk Assessment**: Multi-factor analysis of user data to categorize risk levels (low, moderate, high, crisis)
- **Chatbot**: Conversational AI for providing coping strategies and emotional support
- **Safety Features**: Built-in crisis detection and escalation protocols

### Authentication & Security
- **Session-based Authentication**: Server-side sessions with secure HTTP-only cookies
- **Password Security**: Scrypt-based password hashing with random salts
- **Role-based Access Control**: Three-tier user system (student, peer_buddy, admin)
- **CSRF Protection**: Implemented through same-site cookie policies and proper session management

### Key Features Architecture
- **Mood Tracking**: Comprehensive mood logging with multiple metrics (energy, anxiety, stress, sleep quality)
- **Journal System**: Private journaling with AI sentiment analysis and risk flag detection
- **Assessment Tools**: Standardized mental health assessments (PHQ-9, GAD-7, GHQ)
- **Gamification**: Points, badges, and streak tracking to encourage engagement
- **Crisis Support**: Immediate help resources and escalation protocols
- **Peer Support**: Structured peer buddy system with moderated interactions
- **Resource Hub**: Categorized mental health resources with multilingual support

### Monorepo Structure
- **Shared Schema**: Common TypeScript types and Zod validation schemas shared between frontend and backend
- **Path Aliases**: Configured for clean imports (@/, @shared/, @assets/)
- **Development Workflow**: Single command development with concurrent frontend and backend servers

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database for scalable data storage
- **AI Services**: OpenAI API for GPT-5 powered mental health analysis and chatbot functionality

### Development & Build Tools
- **Package Manager**: npm with lockfile for reproducible builds
- **TypeScript Compiler**: Shared configuration across frontend and backend
- **Vite**: Frontend build tool with React plugin and development server
- **ESBuild**: Backend bundling for production deployment

### UI & Styling Dependencies
- **Radix UI**: Accessible component primitives for forms, dialogs, navigation
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Consistent icon library for UI elements
- **Font Integration**: Google Fonts (Inter, Poppins, JetBrains Mono) and Font Awesome

### Backend Dependencies
- **Express Ecosystem**: Core server with body parsing and static file serving
- **Passport.js**: Authentication middleware with local strategy
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Session Storage**: Express sessions with memory store (upgradeable to Redis)

### Development Enhancements
- **Replit Integration**: Runtime error overlay and development banner for Replit environment
- **Hot Module Replacement**: Vite HMR for rapid frontend development
- **Error Handling**: Comprehensive error boundaries and API error management

### Monitoring & Analytics
- **Request Logging**: Custom middleware for API request/response logging
- **Performance Tracking**: Development-time performance monitoring
- **Error Tracking**: Structured error handling with proper HTTP status codes