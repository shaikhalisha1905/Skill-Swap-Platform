
# Skill Swap Platform

A web-based platform that allows students to share their skills, exchange knowledge, and access learning resources.

## Project Overview

Skill Swap Platform helps students connect with each other, share their skills, and learn collaboratively.

Students can add skills, request skill exchanges, share notes, and manage their profiles. Admins can manage students and approve submitted skills.

## Features

### Student Features
- Student Registration and Login
- Forgot Password with Email OTP
- Student Dashboard
- Add and Manage Skills
- View Other Students' Skills
- Skill Exchange Requests
- Notes and Document Sharing
- Profile Management
- Feedback System
- Contact Page

### Admin Features
- Admin Dashboard
- Student Management
- Skill Approval
- Student Blocking
- Dashboard Statistics

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcrypt

## Project Structure

Skill-Swap-Platform/
- frontend/ - React frontend
- backend/ - Node.js and Express backend
- screenshots/ - Project screenshots
- README.md
- .gitignore

## Screenshots

Screenshots of the application will be added here.

## Installation and Setup

### 1. Clone the Repository

    git clone https://github.com/shaikhalisha1905/Skill-Swap-Platform.git

### 2. Backend Setup

    cd Skill-Swap-Platform/backend
    npm install

Create a `.env` file inside the backend folder.

Configure the required environment variables using `.env.example`.

### 3. Frontend Setup

Open another terminal:

    cd Skill-Swap-Platform/frontend
    npm install

Configure the frontend API URL if required.

### 4. Run the Application

Start the backend using the script defined in backend/package.json.

Start the frontend using:

    npm run dev

Open the local URL shown by Vite in your browser.

## Environment Variables

The backend requires environment variables for database connection, email configuration, and authentication.

Refer to `backend/.env.example` for the required variable names.

Never upload your actual `.env` file or private credentials to GitHub.

1. Navigate to the backend folder.
2. Copy .env.example.
3. Rename the copied file to .env.
4. Add your own MongoDB and Gmail credentials.
5. Save the file and start the backend.

## File Uploads

Uploaded notes and documents are stored locally in the backend uploads directory.

The uploads directory is excluded from Git tracking to protect user-uploaded files.

Create the uploads directory before running the application if it does not exist.

## Security

- Environment variables are excluded from version control.
- Passwords are hashed before storage.
- Private uploaded documents are not included in the repository.

## Future Scope

- Real-time messaging
- Advanced skill recommendations
- Improved student collaboration
- More resource-sharing features

## Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Login Page
![Login Page](screenshots/login.png)

### Student Dashboard
![Student Dashboard](screenshots/dashboard.png)

### skill Page
![Skill Page](screenshots/skill.png)

### Exchange Request Page
![Request Exchange Page](screenshots/skillexchange.png)

### Profile Page
![Student Profile Page](screenshots/login.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

