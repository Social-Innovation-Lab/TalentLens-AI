# Overview

TalentLens is an AI-powered candidate ranking and analysis web application that ingests CVs and job descriptions, extracts structured data, and ranks candidates against requirements. The system provides visual dashboards including radar charts, skills heatmaps, and experience timelines for comprehensive talent evaluation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript and utilizes a component-based architecture. Key design decisions include:

- **React with Vite**: Chosen for fast development builds and modern ES module support
- **Wouter Router**: Lightweight client-side routing solution instead of React Router
- **TanStack Query**: State management for server synchronization and caching
- **Shadcn/ui Components**: Pre-built accessible components with Radix UI primitives
- **Tailwind CSS**: Utility-first styling with CSS variables for theming
- **Component Structure**: Organized into reusable UI components, page components, and feature-specific components

## Backend Architecture
The backend follows a RESTful API pattern built with Express.js and TypeScript:

- **Express.js Server**: Handles HTTP requests and middleware
- **Service Layer Pattern**: Separated business logic into dedicated service modules for CV parsing, JD parsing, embeddings, scoring, and LLM integration
- **File Upload Handling**: Multer middleware for processing CV and JD uploads with validation
- **OCR Integration**: Fallback text extraction for image-based PDFs using tesseract
- **Async Processing**: Background job processing for analysis tasks

## Data Storage Solutions
The application uses PostgreSQL with Drizzle ORM for data persistence:

- **Drizzle ORM**: Type-safe database operations with schema-first approach
- **Neon Database**: Serverless PostgreSQL for production deployment
- **Data Retention**: Built-in GDPR compliance with automatic data purging after 30 days
- **Schema Design**: Structured tables for users, job descriptions, candidates, analyses, and candidate scores
- **Embedding Storage**: Vector embeddings stored as real arrays for semantic search capabilities

## Authentication and Authorization
Simple role-based access control:

- **JWT Authentication**: Session-based authentication for user management
- **Role System**: Recruiter and viewer roles with different permission levels
- **Session Management**: Connect-pg-simple for PostgreSQL session storage

## AI and Processing Services
The application integrates multiple AI services for intelligent candidate matching:

- **OpenAI Integration**: Text embeddings (text-embedding-3-small) for semantic similarity and GPT models for LLM signals
- **Hybrid Scoring**: Combines rule-based matching, embedding similarity, and LLM analysis
- **Caching Strategy**: Embedding cache to reduce API costs and improve performance
- **Fallback Mechanisms**: Heuristic scoring when LLM services are unavailable

# External Dependencies

## Third-party Services
- **OpenAI API**: Text embeddings and GPT models for AI-powered analysis
- **Neon Database**: Serverless PostgreSQL hosting
- **Node-cron**: Scheduled jobs for data retention cleanup

## Key Libraries and Frameworks
- **Frontend**: React, TanStack Query, Wouter, Shadcn/ui, Tailwind CSS
- **Backend**: Express.js, Drizzle ORM, Multer, Zod validation
- **AI/ML**: OpenAI SDK, custom scoring algorithms
- **File Processing**: PDF parsing libraries, OCR tools, document extractors
- **Development**: Vite, TypeScript, ESBuild for production builds

## Infrastructure Dependencies
- **Database**: PostgreSQL (Neon in production, configurable for development)
- **File Storage**: Local file system for temporary upload processing
- **Session Store**: PostgreSQL-backed session management
- **Deployment**: Replit-optimized with development plugins and error handling