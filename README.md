# PingPoint – Real-Time Chat Application

PingPoint is a modern messaging application built with **React** and **Django REST Framework**. It provides a clean chat interface where users can register, log in, and exchange messages.

## Features

- User registration and login
- Token-based authentication
- One-to-one messaging
- Send and retrieve chat messages
- Message timestamps
- Modern, responsive user interface
- Light and dark themes
- PostgreSQL database integration

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL (Supabase) |
| Authentication | Token Authentication |
| Styling | CSS |
| Version Control | Git and GitHub |

## Project Structure

```text
PingPoint/
│
├── backend/
│   ├── chat/
│   ├── users/
│   ├── config/
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/TAparna31/PingPoint.git
cd PingPoint
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the backend dependencies used by the project and configure the required environment variables.

Run database migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite, usually:

`http://localhost:5173/`

## Security

- Environment variables are used for sensitive configuration.
- Secret files and local database files are excluded through `.gitignore`.
- Never publish passwords, API keys, database credentials, or authentication tokens.

## Future Improvements

- Real-time messaging using WebSockets
- Online/offline user status
- Read receipts
- Message notifications
- Image and file sharing
- Group conversations
- Production deployment

## Author

**T Aparna**

GitHub: [TAparna31](https://github.com/TAparna31)

## Repository

[https://github.com/TAparna31/PingPoint](https://github.com/TAparna31/PingPoint)
