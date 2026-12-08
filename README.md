# PricePilot – Smart Product Price Comparison & Tracking Platform

PricePilot is a full-stack web application that helps users compare product prices across multiple sellers, identify the lowest available offers, track historical price variations, and manage their favourite products through a personalized wishlist.

The platform provides a simple and intuitive interface for making informed purchasing decisions.

## 🚀 Features

### 🛍️ Product Search & Discovery
- Search for products by name or keyword.
- Browse products through category-based navigation.
- View detailed product information.

### 💰 Price Comparison
- Compare product prices across multiple sellers.
- Identify the lowest available offer.
- View potential savings between sellers.
- Access seller and product links.

### 📊 Price History Tracking
- View historical product price variations.
- Interactive price history charts.
- Identify the lowest and highest recorded prices.

### 🔍 Advanced Filtering & Sorting
- Filter products by category.
- Apply minimum and maximum price filters.
- Filter products by seller.
- Sort products based on available criteria.

### 🔐 User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected user-specific functionality.

### ❤️ Personalized Wishlist
- Add products to your wishlist.
- View saved products.
- Remove products from your wishlist.
- Prevent duplicate wishlist entries.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| API Communication | REST APIs, Axios |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Charts | Chart.js |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Structure

```text
PricePilot/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
├── README.md
└── package.json
```

## ⚙️ Installation & Setup

Follow these steps to run PricePilot locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Ritika2121/PricePilot.git
```

### 2. Navigate to the Project Directory

```bash
cd PricePilot
```

### 3. Backend Setup

Open a terminal and navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure your MySQL connection details and authentication secrets according to the backend configuration.

Make sure your MySQL server is running and the required database and tables have been created.

Start the backend using the start command configured in `backend/package.json`.

### 4. Frontend Setup

Open another terminal:

```bash
cd PricePilot/frontend
npm install
```

Start the React development server:

```bash
npm run dev
```

### 5. Access the Application

Open the local development URL displayed in your frontend terminal, usually:

```text
http://localhost:5173
```

Make sure the backend is also running and the frontend API configuration points to the correct backend address.

## 🔒 Security

- Passwords are hashed before being stored.
- JWT authentication is used for protected operations.
- Environment variables are excluded from version control.
- Database credentials and authentication secrets should never be committed to GitHub.

## 🎯 Project Objective

The objective of PricePilot is to simplify product price comparison by bringing seller-wise pricing, historical price information, and personalized product management into one platform.

The project demonstrates practical implementation of full-stack development concepts, REST API integration, relational database management, authentication, and responsive user interface development.

## 👩‍💻 Developer

**Ritika Srivastava**

B.Tech – Computer Science and Engineering  
Techno Main Salt Lake, Kolkata

GitHub: [Ritika2121](https://github.com/Ritika2121)

## 📌 Repository

[View
