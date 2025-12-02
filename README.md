# PakHealth Connect - Doctor Appointment Platform

A comprehensive healthcare appointment booking system with patient and doctor dashboards, built with Node.js/Express backend and vanilla JavaScript frontend.

## Features

- ✅ Patient and Doctor Authentication (Signup/Login)
- ✅ Enhanced Profile Pages for Patients and Doctors
- ✅ Appointment Booking System
- ✅ Appointment Status Management (Pending/Confirmed/Completed)
- ✅ Doctor Search by Specialty and City
- ✅ Patient Reviews and Ratings
- ✅ Responsive Design
- ✅ Logout Functionality
- ✅ RESTful API Backend

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Backend Server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Open your browser and navigate to: `http://localhost:3000`
   - The server will serve the static HTML files and handle API requests

### Backend API Endpoints

- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `POST /api/patients/signup` - Patient registration
- `POST /api/patients/login` - Patient login
- `POST /api/doctors/login` - Doctor login
- `GET /api/appointments/patient/:email` - Get patient appointments
- `GET /api/appointments/doctor/:doctorId` - Get doctor appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment status
- `POST /api/doctors/:id/reviews` - Add review to doctor
- `PUT /api/patients/:email` - Update patient profile

### Default Doctor Credentials

For testing, you can use these doctor accounts:

1. **Dr. Ayesha Khan (Dermatologist)**
   - Email: `ayesha.derm@pakhealth.pk`
   - Password: `derm123`

2. **Dr. Fahad Siddiqui (Cardiologist)**
   - Email: `fahad.cardio@pakhealth.pk`
   - Password: `cardio123`

3. **Dr. Sana Malik (Pediatrician)**
   - Email: `sana.peds@pakhealth.pk`
   - Password: `peds123`

4. **Dr. Hamza Qureshi (Neurologist)**
   - Email: `hamza.neuro@pakhealth.pk`
   - Password: `neuro123`

### Features Overview

#### Patient Features
- Sign up and create account
- Login to dashboard
- View and edit profile
- Search for doctors
- Book appointments
- View appointment history
- Logout functionality

#### Doctor Features
- Login to dashboard
- View complete profile with all details
- View incoming appointments
- Update appointment status
- Logout functionality

### Notes

- The backend uses in-memory storage (arrays) for simplicity. In production, you should use a database like MongoDB or PostgreSQL.
- The frontend falls back to localStorage if the backend is unavailable.
- CORS is enabled for development. Adjust CORS settings for production.

## Project Structure

```
.
├── server.js          # Express backend server
├── app.js            # Frontend JavaScript
├── index.html        # Home page
├── patient-dashboard.html
├── doctor-dashboard.html
├── styles.css        # Styling
├── package.json      # Dependencies
└── README.md         # This file
```

## Development

To modify the backend, edit `server.js`. The frontend code is in `app.js`. The application uses a hybrid approach where it tries to use the backend API first, and falls back to localStorage if the backend is unavailable.


