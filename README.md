
# Findly Campus — Lost & Found Match System

## Project Overview

Findly Campus is a full-stack campus lost and found
management system that helps students report, discover,
and match lost and found items through a centralized
platform.

## Project Structure

| Folder | Description |
|--------|-------------|
| CE1/ | CE1 - HTML, CSS and JavaScript frontend |
| CE2/ | CE2 - MVC-based backend and REST APIs |
| FE/ | FE - React frontend implementation |

## Features

- Student registration and login
- JWT-based authentication
- Password validation
- Demo OTP-based password recovery
- Lost and found item reporting
- Image upload and camera capture
- Dashboard overview
- Browse and search reports
- My Reports management
- Smart item matching
- MongoDB database integration
- Responsive user interface

## Technology Stack

### CE1 - Original Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API

### CE2 - Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcrypt
- Multer
- MVC Architecture
- REST APIs

### FE - React Frontend

- React.js
- Vite
- JavaScript
- CSS
- Component-based architecture

## Installation and Setup

### 1. Backend Setup

Navigate to the backend directory:

    cd CE2
    npm install

Copy the environment configuration:

    cp .env.example .env

Configure your MongoDB connection string, JWT secret,
and frontend origins in the .env file.

Start the backend:

    npm run dev

Backend URL:

    http://localhost:5001

### 2. Original HTML Frontend

Open the CE1 directory in VS Code.

Open index.html using the Live Server extension.

Frontend URL:

    http://127.0.0.1:5500

### 3. React Frontend

Open a separate terminal:

    cd FE
    npm install
    npm run dev

React frontend URL:

    http://localhost:5173

### 4. Production Build

Inside the FE directory:

    npm run build

## Authentication APIs

| Method | Endpoint |
|--------|----------|
| POST | /api/auth/signup |
| POST | /api/auth/login |
| POST | /api/auth/forgot-password |
| POST | /api/auth/verify-otp |
| POST | /api/auth/reset-password |

## Password Recovery

The project includes a demonstration OTP-based password
recovery system for academic evaluation.

- Restricted to a configured test account
- Random six-digit OTP generation
- Five-minute OTP expiration
- Limited verification attempts
- Hashed OTP storage
- Temporary password reset token
- Password hashing using bcrypt

Demo OTP is displayed on the screen instead of being
sent through an email service.

Demo recovery is disabled by default and must only
be enabled in a local development environment.

## Security

- Password hashing
- JWT-based authentication
- Environment variable configuration
- Protected API routes
- Input validation
- OTP expiration and attempt limits
- Sensitive files excluded through .gitignore

Never upload actual .env files, database credentials,
JWT secrets, or private user uploads to GitHub.

## Testing

- Backend API testing using Thunder Client
- MongoDB database connectivity verified
- Original HTML frontend tested
- React frontend tested
- Demo password recovery tested
- React production build completed successfully

## Project Purpose

This project demonstrates full-stack web development,
MVC architecture, REST API integration, database
management, authentication, and conversion of a
traditional frontend into a React application.

Developed for academic evaluation.
