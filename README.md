# PharmaCare — Online Pharmacy Management System

PharmaCare is a full-featured, client-side web application for managing an online pharmacy. It enables customers to browse and purchase medicines, manage their cart, and track orders — while providing administrators with a dedicated panel to manage products, customers, and orders in real time.

Built as a **Single-Page Application (SPA)** using **AngularJS** for frontend routing and state management, and **Supabase** (PostgreSQL-based BaaS) as the backend database and authentication layer.

---

## ✨ Features

### 🛒 Customer Features

- Browse and search the full medicines catalog
- Filter products by name or category
- Add items to cart, update quantities, and place orders
- Secure registration & login with bcrypt-hashed passwords
- View personal profile and order history

### 🔧 Admin Panel

- Dashboard with stats: total products, customers, and orders
- Full CRUD for medicines management
- View and manage registered customers
- Update order status (pending → shipped → delivered)

---

## 🛠️ Tech Stack

| Layer              | Technology            | Purpose                                        |
| ------------------ | --------------------- | ---------------------------------------------- |
| Frontend Framework | AngularJS 1.x         | SPA routing, controllers, directives, services |
| Routing            | angular-route.min.js  | Client-side `$routeProvider` navigation        |
| Backend / DB       | Supabase (PostgreSQL) | Database, REST API, authentication             |
| UI Framework       | Bootstrap 5           | Responsive grid, components, utilities         |
| Icons              | Bootstrap Icons       | SVG icon library (~2000+ icons)                |
| Notifications      | Toastr.js             | Non-blocking user notifications                |
| Password Hashing   | bcrypt.min.js         | Client-side password hashing                   |
| DOM Utilities      | jQuery 4.0.0          | Used minimally for DOM utilities               |
| Styling            | Custom CSS            | Per-page and per-feature stylesheets           |

---

## 📁 Project Structure

```
Project/
├── index.html                    # SPA entry point, loads all scripts/styles
├── app.js                        # AngularJS app module + route definitions
├── config/
│   └── env.js                    # Supabase URL & API key configuration
├── controllers/                  # AngularJS controllers (business logic)
│   ├── authController.js         # Login / Register logic
│   ├── HomeController.js         # Home page / featured products
│   ├── ProductsController.js     # Product listing & filtering
│   ├── CartController.js         # Shopping cart management
│   ├── profileController.js      # User profile view/edit
│   ├── navbarController.js       # Navigation state
│   ├── searchbarController.js    # Search functionality
│   ├── adminHomeController.js    # Admin dashboard stats
│   ├── medicinesManagementController.js
│   ├── customersManagementController.js
│   └── ordersManagementController.js
├── services/                     # AngularJS services (data access layer)
│   ├── authService.js
│   ├── userService.js
│   ├── productService.js
│   ├── categoriesService.js
│   ├── Cartservice.js
│   └── toastrService.js
├── directives/                   # Reusable AngularJS directives
│   ├── navbar.js
│   ├── footer.js
│   └── searchbar.js
├── views/                        # HTML templates (ng-view targets)
│   ├── home.html
│   ├── auth.html
│   ├── products.html
│   ├── Cart.html
│   ├── profile.html
│   ├── about.html
│   ├── contact.html
│   └── admin panel/
│       ├── adminHome.html
│       ├── medicinesManagement.html
│       ├── customersManagement.html
│       └── ordersManagement.html
├── css/                          # Stylesheets
│   ├── bootstrap.min.css
│   ├── bootstrap-icons/
│   └── ...
└── js/                           # Vendor JavaScript files
    ├── angular.min.js
    ├── angular-route.min.js
    ├── bcrypt.min.js
    ├── jquery-4.0.0.min.js
    └── toastr.min.js
```

---

## 🗺️ Routing

| Route              | View Template                                | Controller                    |
| ------------------ | -------------------------------------------- | ----------------------------- |
| `/`                | `views/home.html`                            | HomeController                |
| `/auth`            | `views/auth.html`                            | authController                |
| `/products`        | `views/products.html`                        | ProductsController            |
| `/cart`            | `views/Cart.html`                            | CartController                |
| `/profile`         | `views/profile.html`                         | profileController             |
| `/about`           | `views/about.html`                           | —                             |
| `/contact`         | `views/contact.html`                         | —                             |
| `/admin`           | `views/admin panel/adminHome.html`           | adminHomeController           |
| `/admin/medicines` | `views/admin panel/medicinesManagement.html` | medicinesManagementController |
| `/admin/customers` | `views/admin panel/customersManagement.html` | customersManagementController |
| `/admin/orders`    | `views/admin panel/ordersManagement.html`    | ordersManagementController    |

---

## ⚙️ Architecture

### Application Flow

The app boots from `index.html`, which bootstraps the AngularJS module and loads all vendor and app scripts. `$routeProvider` in `app.js` maps URL paths to controllers and HTML view templates. A central `<ng-view>` directive serves as the dynamic content container.

Global UI elements (navbar, footer, searchbar) are implemented as AngularJS directives so they remain consistent and reactive across all routes.

### Backend Integration (Supabase)

All database interactions happen via the Supabase REST API using AngularJS's `$http` service. The API URL and anonymous key are stored in `config/env.js`.

```
GET    /rest/v1/medicines             → fetch all
POST   /rest/v1/medicines             → create
PATCH  /rest/v1/medicines?id=eq.{id}  → update
DELETE /rest/v1/medicines?id=eq.{id}  → delete
```

### Authentication

Handled client-side through `authService.js`. Passwords are hashed using `bcrypt.js` before being sent to or compared against Supabase. Session state is stored in AngularJS's `$rootScope` and shared across all controllers.

### Role-Based Access

| Role         | Access                                                                         |
| ------------ | ------------------------------------------------------------------------------ |
| **Customer** | Home, Products, Cart, Profile, About, Contact                                  |
| **Admin**    | All customer routes + Admin dashboard, Medicines, Customers, Orders management |

---

## 🗄️ Database Schema

### `users`

| Column     | Type       | Description               |
| ---------- | ---------- | ------------------------- |
| id         | uuid / int | Primary key               |
| name       | text       | Full name                 |
| email      | text       | Unique email address      |
| password   | text       | bcrypt-hashed password    |
| role       | text       | `'customer'` or `'admin'` |
| created_at | timestamp  | Account creation date     |

### `medicines`

| Column      | Type      | Description          |
| ----------- | --------- | -------------------- |
| id          | int       | Primary key          |
| name        | text      | Medicine name        |
| description | text      | Details / usage info |
| price       | numeric   | Price per unit       |
| stock       | int       | Available quantity   |
| category_id | int       | FK → categories.id   |
| img_url     | text      | Product image URL    |
| tag         | text      | Medicine tag         |
| created_at  | timestamp | Creation date        |

### `categories`

| Column     | Type      | Description                                 |
| ---------- | --------- | ------------------------------------------- |
| id         | int       | Primary key                                 |
| name       | text      | Category name (e.g., Antibiotics, Vitamins) |
| img_url    | text      | Category image URL                          |
| created_at | timestamp | Creation date                               |

### `orders`

| Column      | Type       | Description                                       |
| ----------- | ---------- | ------------------------------------------------- |
| id          | int        | Primary key                                       |
| user_id     | int / uuid | FK → users.id                                     |
| total_price | numeric    | Total order amount                                |
| status      | text       | `pending` / `shipped` / `delivered` / `cancelled` |
| created_at  | timestamp  | Order placement date                              |

### `order_items`

| Column      | Type    | Description            |
| ----------- | ------- | ---------------------- |
| id          | int     | Primary key            |
| order_id    | int     | FK → orders.id         |
| medicine_id | int     | FK → medicines.id      |
| quantity    | int     | Ordered quantity       |
| unit_price  | numeric | Price at time of order |
| subtotal    | numeric | quantity × unit_price  |

---

## 📦 Services Reference

| Service                | Responsibility           | Key Methods                                                    |
| ---------------------- | ------------------------ | -------------------------------------------------------------- |
| `authService.js`       | Authentication & session | `login()`, `register()`, `logout()`, `getCurrentUser()`        |
| `userService.js`       | User profile data        | `getUser()`, `updateUser()`                                    |
| `productService.js`    | Medicine/product data    | `getAll()`, `getById()`, `create()`, `update()`, `delete()`    |
| `categoriesService.js` | Product categories       | `getCategories()`, `addCategory()`                             |
| `Cartservice.js`       | Cart state & orders      | `addToCart()`, `removeFromCart()`, `placeOrder()`, `getCart()` |
| `toastrService.js`     | UI notifications         | `success()`, `error()`, `warning()`, `info()`                  |
