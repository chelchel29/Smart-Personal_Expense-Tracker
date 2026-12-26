# Smart Personal Expense Tracker

## Project Overview

Smart Personal Expense Tracker is a mobile application developed as an internship project to help users manage their personal finances easily and efficiently.

The application allows users to record income and expenses, monitor financial balances, organize transactions into categories, and analyze spending habits through financial charts and calendar-based summaries.

The system uses React Native and Expo for mobile application development, FastAPI for backend services, and PostgreSQL for database management.

## Features

### Authentication

- User registration and login
- JWT-based authentication
- Forgot password
- Email-based password reset
- User logout

### Dashboard

- Total balance overview
- Total income and expenses
- Monthly financial charts
- Recent transactions

### Transaction Management

- Add income and expense transactions
- View transaction history
- Search and filter transactions
- Edit and delete transactions
- Category-based transaction organization

### Statistics

- Income and expense analysis
- Category-based financial summaries
- Financial visualization using charts
- Monthly spending analysis

### Calendar

- Calendar-based transaction tracking
- Daily income and expense summaries
- Monthly financial activities

### Category Management

- Default income and expense categories
- Create custom categories
- Edit category names and icons
- Delete custom categories

### Profile Management

- View personal information
- Edit user profile
- Update profile picture

### Application Settings

- USD and MMK currency support
- Configurable exchange rates
- Application information
- Help and Support

## Technologies Used

| Component             | Technology           |
| --------------------- | -------------------- |
| Frontend              | React Native         |
| Mobile Development    | Expo                 |
| Programming Languages | TypeScript, Python   |
| Navigation            | Expo Router          |
| Backend               | FastAPI              |
| Database              | PostgreSQL           |
| ORM                   | SQLAlchemy           |
| Database Migration    | Alembic              |
| Database Driver       | Psycopg              |
| Authentication        | JSON Web Token (JWT) |
| Password Hashing      | Pwdlib and Argon2    |
| Data Validation       | Pydantic             |
| API Server            | Uvicorn              |
| Version Control       | Git and GitHub       |
| Development Tool      | Visual Studio Code   |
| Mobile Testing        | Expo Go              |

## System Architecture

The application follows a three-tier architecture consisting of the frontend, backend, and database.

```mermaid
flowchart TD
    A["User"] <--> B["React Native and Expo"]
    B <-->|REST API / JSON| C["Python and FastAPI"]
    C <-->|SQLAlchemy| D[("PostgreSQL Database")]
```

## Project Structure

```text
Expense_Tracker/
│
├── frontend/
│   ├── assets/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── theme/
│   │   └── types/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── .env.example
│   ├── .gitignore
│   ├── alembic.ini
│   └── requirements.txt
│
├── database/
├── .gitignore
└── README.md
```

## Prerequisites

Before running the application, install:

- Node.js and npm
- Python 3.12
- PostgreSQL
- Git
- Visual Studio Code
- Expo Go on a mobile device

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/chelchel29/Smart-Personal_Expense-Tracker.git
```

Navigate to the project folder:

```bash
cd Smart-Personal_Expense-Tracker
```

### 2. Backend Setup

Navigate to the backend folder:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required dependencies:

```powershell
python -m pip install -r requirements.txt
```

Create a `.env` file using the provided template:

```powershell
Copy-Item .env.example .env
```

Update the environment variables with your own database and email configuration.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=your_database_password

JWT_SECRET_KEY=your_secure_random_secret_key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

PASSWORD_RESET_EXPIRE_MINUTES=15

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
SMTP_FROM_NAME="Smart Personal Expense Tracker"
```

Use a unique, securely generated JWT secret key.

### 3. Database Setup

Ensure PostgreSQL is installed and running.

Create a PostgreSQL database named:

```sql
CREATE DATABASE expense_tracker;
```

Apply the database migrations from the backend directory:

```powershell
alembic upgrade head
```

### 4. Run the Backend

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend API:

http://localhost:8000

Swagger API Documentation:

http://localhost:8000/docs

Health Check:

http://localhost:8000/health

### 5. Frontend Setup

Open a new terminal from the project root and navigate to the frontend folder:

```powershell
cd frontend
```

Install the frontend dependencies:

```powershell
npm ci
```

Create a `.env` file:

```powershell
Copy-Item .env.example .env
```

Configure the backend API URL:

```dotenv
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:8000
```

Replace `YOUR_LOCAL_IP` with the computer's IPv4 address.

On Windows, the IP address can be found using:

```powershell
ipconfig
```

Ensure that the mobile device and computer are connected to the same Wi-Fi network.

### 6. Run the Frontend

```powershell
npx expo start
```

Scan the generated QR code using Expo Go to open the mobile application.

## Testing

Functional testing was performed on the following application modules:

- User authentication
- Password recovery
- Dashboard and financial calculations
- Income and expense transactions
- Search and filtering
- Statistics and charts
- Calendar
- Category management
- Profile management
- Currency settings
- Help and Support
- User logout

TypeScript validation:

```powershell
npx tsc --noEmit
```

Backend dependency validation:

```powershell
python -m pip check
```

## Git Branch Structure

| Branch   | Description                    |
| -------- | ------------------------------ |
| main     | Final integrated application   |
| dev      | Integration and testing        |
| frontend | Mobile application development |
| backend  | API and database development   |

## Security

- JWT-based user authentication
- Password hashing
- Token-based password recovery
- Environment variable configuration
- User-specific transaction and category records

Sensitive information, including passwords, secret keys, and environment files, must not be committed to GitHub.

## Application Screenshots

The application includes the following main screens:

- Welcome and Authentication
- Dashboard
- Statistics
- Transactions
- Add Income and Add Expense
- Calendar
- Profile and Edit Profile
- Categories and Edit Category
- App Settings
- Help and Support

## Future Improvements

- Budget planning and expense limits
- Financial report export
- Spending notifications and reminders
- Automatic exchange-rate updates
- Additional financial insights

## Developer

Developed by: [Your Name]

Project: Smart Personal Expense Tracker

Project Type: Internship Project

## Acknowledgements

Special thanks to my internship supervisor and team members for their guidance, support, and feedback throughout the development of this project.
