# 🧺 FreshPress – Smart Laundry Management System

**Making laundry simple, convenient, and accessible.**

FreshPress is a modern laundry management and booking platform designed to simplify how customers access laundry services. The platform connects customers with laundry service management through an easy-to-use digital experience.

Customers can explore laundry services, view prices, book collections, arrange deliveries, make payments, and track their orders. Administrators can manage customers, orders, services, and business performance from a centralized dashboard.

---

## 🌟 Project Overview

FreshPress aims to modernize laundry services in Kisii County, Kenya, by reducing the inconvenience of traditional laundry arrangements.

The platform provides a convenient way for customers to request laundry services without necessarily visiting a physical laundry facility.

It also gives administrators the tools needed to manage daily operations efficiently.

## ✨ Key Features

### 👤 Customer Features

- Customer registration and secure login.
- Personal customer dashboard.
- Browse available laundry services.
- View laundry packages and pricing.
- Book laundry services online.
- Schedule laundry collection and delivery.
- Provide collection and delivery details.
- Make payments.
- Track laundry orders.
- View order history.
- Manage personal profile and account settings.
- Contact customer support.

### 🛠️ Administrator Features

- Secure administrator authentication.
- Centralized administrative dashboard.
- Manage registered customers.
- View and manage laundry orders.
- Update order information and statuses.
- Manage laundry services.
- Manage service pricing.
- Monitor business revenue.
- View business analytics.
- Manage customer messages.
- Configure system settings.

### 🚚 Convenience Features

- Laundry collection and delivery arrangements.
- Order tracking.
- Flexible laundry packages.
- Transparent service pricing.
- Customer-focused booking experience.

---

## 💰 Laundry Packages and Pricing

FreshPress uses weight-based pricing for laundry services.

| Laundry Weight  | Price (KES) |
| --------------- | ----------: |
| 0–1 kg          |         100 |
| 1.1–2 kg        |         250 |
| 5–9.9 kg        |         500 |
| 10 kg and above |       1,000 |

**Delivery fee:** KES 150.

_Note: These are the initial example prices. Actual prices should be confirmed through the application's pricing configuration._

---

## 🧰 Technology Stack

FreshPress is developed using modern web technologies.

| Component            | Technology         |
| -------------------- | ------------------ |
| Frontend             | Next.js            |
| Programming Language | TypeScript         |
| Styling              | CSS / Tailwind CSS |
| Backend              | Python             |
| Backend Framework    | FastAPI            |
| Database             | SQLite             |
| Package Management   | npm and pip        |
| Version Control      | Git and GitHub     |

---

## 📁 Project Structure

```text
FreshPress/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── security.py
│   │   │
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   │
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── requirements.txt
│   ├── check_users.py
│   ├── fix_db.py
│   └── register_admin.py
│
├── frontend/
│   ├── app/
│   │   ├── about/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── client/
│   │   ├── contact/
│   │   ├── pricing/
│   │   ├── services/
│   │   └── page.tsx
│   │
│   ├── package.json
│   ├── next.config.js
│   └── tsconfig.json
│
└── .gitignore
```

---

## ⚙️ Installation and Setup

Follow these instructions to run FreshPress on your local computer.

### 1. Clone the Repository

```bash
git clone https://github.com/hamisi289/FreshPress.git
```

Navigate into the project:

```bash
cd FreshPress
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

The backend will normally be available at:

```text
http://127.0.0.1:8000
```

FastAPI API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd FreshPress/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:3000
```

_Note: These commands assume the project uses the standard Next.js development script and FastAPI application entry point. Configure any required environment variables and database settings before running the application._

---

## 🔐 Security

FreshPress is designed with application security in mind.

Security considerations include:

- Password protection and authentication.
- Role-based access for customers and administrators.
- Protected administrative routes.
- Backend validation of incoming requests.
- Secure handling of application configuration.
- Separation of frontend and backend responsibilities.

**Important:** Never upload passwords, secret keys, database credentials, or private environment files to GitHub.

---

## 🎯 Project Objectives

1. Digitize traditional laundry service operations.
2. Make laundry booking easier and more convenient.
3. Improve communication between customers and laundry administrators.
4. Provide transparent laundry service pricing.
5. Improve order management and tracking.
6. Support efficient business administration.
7. Encourage technology adoption among local businesses.

---

## 🚀 Future Improvements

Potential future enhancements include:

- Integrated M-Pesa payments.
- Interactive pickup and delivery maps.
- Real-time order status notifications.
- SMS and email notifications.
- Advanced business analytics.
- Customer reviews and ratings.
- Automated delivery scheduling.
- Mobile application support.

---

## 👨‍💻 Development

FreshPress is a software development project focused on applying modern web development technologies to solve practical laundry service management challenges.

The project combines frontend development, backend engineering, database management, authentication, and business process automation.

---

## 📄 License

This project is currently maintained as a private software project. All rights are reserved unless otherwise stated.

---

## 📬 Project Repository

**GitHub:** https://github.com/hamisi289/FreshPress

**Project Name:** FreshPress

**Category:** Laundry Management and Booking System

**Target Market:** Kisii County, Kenya

---

### FreshPress

**Wash Smart. Live Easy.**
