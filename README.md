# 🛍️ NovaStore — Full-Stack E-Commerce Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Laravel](https://img.shields.io/badge/Laravel-12.0-FF2D20?style=flat-square&logo=laravel&logoColor=white)](https://laravel.com/)
[![PHP](https://img.shields.io/badge/PHP-^8.2-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

> A modern, enterprise-ready full-stack E-Commerce platform built with **React 19**, **Tailwind CSS**, and a high-performance **Laravel 12 REST API**. Featuring multi-gateway payments (Stripe, Bakong KHQR, Cash on Delivery), dynamic Role-Based Access Control (RBAC), real-time order fulfillment, and a feature-rich Admin Control Suite.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Backend Setup (Laravel API)](#1-backend-setup-laravel-api)
  - [2. Frontend Setup (React + Vite)](#2-frontend-setup-react--vite)
- [Default Seeded Credentials](#-default-seeded-credentials)
- [Environment Configuration](#-environment-configuration)
- [API Endpoints Overview](#-api-endpoints-overview)
- [Payment Gateway Integration](#-payment-gateway-integration)
- [License](#-license)

---

## 🌟 Overview

**NovaStore** is an all-in-one e-commerce solution engineered for performance, security, and scalability. It provides an intuitive storefront for customers, a streamlined order and inventory management system for staff, and a deep administrative portal for store owners.

---

## ✨ Key Features

### 🛒 Customer Storefront
- **Modern Responsive Design**: Clean, ultra-fast interface styled with Tailwind CSS and Lucide icons.
- **Dynamic Content & Banners**: Configurable hero banners, headlines, and curated featured products.
- **Product Catalog & Filtering**: Instant search, category filters, and detailed product showcase.
- **Smart Shopping Cart**: Persistent client-side cart with quantity management and dynamic subtotal calculations.
- **Discounts & Coupons**: Real-time coupon code validation and discount application during checkout.
- **Digital Invoices**: Instant printable and downloadable branded digital invoice modal upon order completion.
- **News & Announcements**: Integrated blog and announcement section for promotions and product launches.

### 💳 Multi-Gateway Payment System
- **Stripe Integration**: Secure card checkout using Stripe Elements with server-side `PaymentIntent` confirmation.
- **Bakong KHQR (Cambodia)**: Real-time dynamic KHQR QR-code generation and automated payment verification.
- **Cash on Delivery (COD)**: Frictionless offline payment option for local deliveries.
- **Payment Webhooks**: Resilient webhook listeners for asynchronous payment status synchronization.

### 👥 Multi-Role Portals & RBAC Security
- **Secure Authentication**: Token-based authentication powered by **Laravel Sanctum**.
- **Role-Based Routing**: Strict frontend guards and backend middleware restricting access by role (`customer`, `staff`, `admin`).
- **Dynamic RBAC Matrix**: Admin interface to create custom roles and configure granular resource permissions.

### 📦 Staff Fulfillment Portal
- **Order Pipeline Management**: Real-time order monitoring and status updates (`pending`, `processing`, `shipped`, `delivered`, `cancelled`).
- **Quick Inventory Restock**: Fast stock count adjustments with automatic out-of-stock indicators.

### ⚙️ Enterprise Admin Suite
- **Analytics Dashboard**: Real-time sales metrics, revenue analytics, total orders, and customer trends.
- **Product Management**: Full CRUD capabilities for products, inventory levels, pricing, and media.
- **Content Management System (CMS)**: Manage blog articles and news releases with rich content attributes.
- **Customer Management**: Customer directory with account status toggling (`active`/`suspended`) and password resets.
- **Support & RMA Returns**: Customer support tickets, return requests, and refund processing.
- **Marketing Engine**: Coupon creation with percentage/fixed discounts, usage limits, and expiry dates.
- **SEO & URL Redirects**: Custom meta tags, OpenGraph data, and 301/302 URL redirect management.
- **Supplier & Purchase Orders**: Supplier database and restock purchase order workflow.
- **Team Management**: Staff directory, role assignment, session revocation, and staff invitation system.
- **Audit Logging**: Comprehensive activity logs tracking user actions, IP addresses, and timestamps.
- **System Health & Diagnostics**: SQL Server / Database health checks, latency monitoring, and database backup triggers.

---

## 🏗️ Architecture & Tech Stack

```
NovaStore Architecture
 ├── Frontend (Client SPA)
 │    ├── React 19 + Vite 8
 │    ├── Tailwind CSS v3
 │    ├── React Router v7
 │    ├── Axios (API Client)
 │    └── @stripe/react-stripe-js
 │
 └── Backend (REST API)
      ├── Laravel 12 Framework
      ├── Laravel Sanctum (Token Auth)
      ├── Stripe PHP SDK
      ├── Bakong KHQR Engine
      └── Database: SQLite / MySQL / Microsoft SQL Server
```

| Layer | Technology |
|---|---|
| **Frontend Framework** | [React 19](https://react.dev/) + [Vite](https://vitejs.dev/) |
| **Styling & UI** | [Tailwind CSS v3](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/) |
| **State & Routing** | React Context API + [React Router v7](https://reactrouter.com/) |
| **Backend Framework** | [Laravel 12](https://laravel.com/) (PHP ^8.2) |
| **API Authentication** | [Laravel Sanctum](https://laravel.com/docs/sanctum) |
| **Payment SDKs** | Stripe PHP SDK (`stripe/stripe-php`), Bakong KHQR |
| **Supported Databases** | SQLite, MySQL, PostgreSQL, Microsoft SQL Server (`sqlsrv`) |

---

## 📁 Project Structure

```text
E-Commerce/
├── backend/                  # Laravel 12 API Backend
│   ├── app/
│   │   ├── Http/Controllers/ # REST API Controllers (Admin, Staff, Public, Auth)
│   │   ├── Models/          # Eloquent ORM Models
│   │   ├── Providers/       # Service Providers
│   │   └── Services/        # Payment & business logic services
│   ├── config/              # Application & Payment Configurations
│   ├── database/
│   │   ├── migrations/      # Database Schema Migrations
│   │   └── seeders/         # Default Data Seeders
│   ├── routes/
│   │   └── api.php          # API Route Definitions
│   ├── .env.example         # Backend environment template
│   └── composer.json        # PHP Dependencies
│
├── frontend/                 # React 19 + Vite Frontend
│   ├── public/              # Static assets & icons
│   ├── src/
│   │   ├── api/             # Axios API client & interceptors
│   │   ├── assets/          # Images & media assets
│   │   ├── components/      # Reusable UI & modal components
│   │   │   ├── checkout/    # Stripe & KHQR payment modals
│   │   │   ├── common/      # Invoices & shared dialogs
│   │   │   └── storefront/  # Hero, products, news, navbar, footer
│   │   ├── context/         # AuthContext & global state
│   │   ├── layouts/         # Storefront, Admin, and Staff layouts
│   │   ├── pages/
│   │   │   ├── admin/       # 12 Admin management modules
│   │   │   ├── auth/        # Login & Register views
│   │   │   ├── staff/       # Orders & Inventory views
│   │   │   └── storefront/  # Home & Cart views
│   │   ├── App.jsx          # Router & Route guards
│   │   ├── index.css        # Tailwind base & custom styles
│   │   └── main.jsx         # Application entrypoint
│   ├── .env.example         # Frontend environment template
│   └── package.json         # Node.js dependencies
│
├── .gitignore               # Root git ignore rules
└── README.md                # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:
- **PHP** >= 8.2 with OpenSSL, PDO, and cURL extensions
- **Composer** (PHP package manager)
- **Node.js** >= 18.x and **npm** / **yarn** / **pnpm**
- **Git**

---

### 1. Backend Setup (Laravel API)

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Configure the environment file:
   ```bash
   # On Windows PowerShell:
   Copy-Item .env.example .env

   # On Linux / macOS / Git Bash:
   cp .env.example .env
   ```

4. Generate the application encryption key:
   ```bash
   php artisan key:generate
   ```

5. Set up the database and run migrations with seed data:
   ```bash
   # For SQLite (default):
   # Ensure database/database.sqlite exists, or create it:
   touch database/database.sqlite

   # Run migrations and seed the initial dataset:
   php artisan migrate:fresh --seed
   ```

6. Create the symbolic link for uploaded storage media:
   ```bash
   php artisan storage:link
   ```

7. Start the Laravel development server:
   ```bash
   php artisan serve --port=8000
   ```
   > 📡 Backend API will be running at `http://localhost:8000/api`

---

### 2. Frontend Setup (React + Vite)

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Configure the environment variables:
   ```bash
   # On Windows PowerShell:
   Copy-Item .env.example .env

   # On Linux / macOS / Git Bash:
   cp .env.example .env
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   > 💻 Frontend Storefront will be accessible at `http://localhost:5173`

---

## 🔑 Default Seeded Credentials

When `php artisan db:seed` is executed, the following pre-configured user accounts are created for testing:

| Role | Email | Password | Access Area |
|---|---|---|---|
| **Admin** | `admin@example.com` | `password123` | Storefront + Admin Portal (`/admin/*`) |
| **Staff** | `staff@example.com` | `password123` | Storefront + Staff Portal (`/staff/*`) |
| **Customer** | `customer1@example.com` | `password123` | Storefront (`/`, `/cart`) |
| **Customer** | `customer2@example.com` | `password123` | Storefront (`/`, `/cart`) |

---

## ⚙️ Environment Configuration

### Backend (`backend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `APP_URL` | `http://localhost:8000` | Backend base URL |
| `DB_CONNECTION` | `sqlite` | Database driver (`sqlite`, `mysql`, `sqlsrv`) |
| `PAYMENT_DEFAULT_GATEWAY` | `stripe` | Default payment method |
| `PAYMENT_TEST_MODE` | `true` | Sandbox/Test mode toggle |
| `STRIPE_KEY` | `pk_test_sample` | Stripe publishable API key |
| `STRIPE_SECRET` | `sk_test_sample` | Stripe secret API key |
| `BAKONG_MERCHANT_ID` | `...` | Bakong KHQR Merchant Account ID |

### Frontend (`frontend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000/api` | Base URL for API requests |
| `VITE_STORAGE_URL` | `http://localhost:8000/storage` | Base URL for media assets |

---

## 🌐 API Endpoints Overview

### Public & Storefront Routes
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System and database health status |
| `GET` | `/api/settings` | Public storefront configurations & banners |
| `GET` | `/api/products` | Browse catalog with search/filter |
| `GET` | `/api/products/{slug}` | View single product details |
| `GET` | `/api/posts` | List blog & announcement posts |
| `POST` | `/api/discounts/validate` | Validate coupon code & calculate discount |
| `POST` | `/api/orders/checkout` | Process checkout & create order |
| `POST` | `/api/orders/{id}/verify-khqr` | Verify KHQR mobile transaction |
| `POST` | `/api/orders/{id}/create-payment-intent` | Generate Stripe PaymentIntent client secret |
| `GET` | `/api/orders/{id}/invoice` | Fetch formatted digital invoice data |

### Authentication Routes
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/register` | Public | Register new customer account |
| `POST` | `/api/login` | Public | Authenticate user & issue Sanctum token |
| `POST` | `/api/logout` | Authenticated | Revoke current user token |
| `GET` | `/api/user` | Authenticated | Fetch active user profile & role |

### Staff Operations (`/api/staff/*`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/staff/orders` | List customer orders for fulfillment |
| `PATCH` | `/api/staff/orders/{id}/status` | Update order processing status |
| `GET` | `/api/staff/products` | View stock and inventory levels |
| `PATCH` | `/api/staff/products/{id}/stock` | Fast stock replenishment adjustment |

### Admin Management (`/api/admin/*`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/analytics` | Sales overview, revenue chart, order stats |
| `PUT` | `/api/admin/settings` | Update site branding, headline, banners |
| `GET/POST/PUT/DELETE` | `/api/admin/products` | Full product catalog management |
| `GET/POST/PUT/DELETE` | `/api/admin/posts` | Blog & announcement article management |
| `GET/PATCH/POST` | `/api/admin/customers` | Customer accounts, status & password reset |
| `GET/PUT/POST` | `/api/admin/support` | Support tickets, RMAs & refund processing |
| `GET/POST/PUT/DELETE` | `/api/admin/discounts` | Coupon campaigns and discount engine |
| `GET/POST/DELETE` | `/api/admin/seo` | SEO tags & 301/302 URL redirects |
| `GET/POST/DELETE` | `/api/admin/suppliers` | Supplier directory & Purchase Orders |
| `GET/PUT/POST` | `/api/admin/staff` | Team directory, invites & session revocation |
| `GET/POST/PUT/DELETE` | `/api/admin/roles` | RBAC role matrix & custom permissions |
| `GET` | `/api/admin/audit-logs` | Security activity & system audit logs |
| `GET` | `/api/admin/system/diagnostics` | Database connection latency & diagnostics |

---

## 🔒 Security Best Practices

- **Never commit `.env` files**: All environment secret files are strictly excluded via `.gitignore`.
- **Sanctum Token Authentication**: Bearer tokens are cryptographically hashed and validated per request.
- **Input Validation**: Robust Laravel request validation prevents malformed inputs and SQL injection.
- **XSS & CORS Protection**: Sanctum CSRF and configured CORS origins defend against cross-site attacks.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
