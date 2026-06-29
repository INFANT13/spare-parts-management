# Vehicle Spare Parts Management System

A full-stack web application for managing vehicle spare parts inventory, orders, suppliers, and categories.

## 🚀 Tech Stack

- **Backend**: Java 17, Spring Boot 3.3, Spring Data JPA
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (SPA)
- **Database**: H2 (in-memory, default) / MySQL (production)
- **Build**: Maven

## ✨ Features

- 📦 **Parts Inventory** — Add, edit, delete spare parts with stock tracking
- 🏷️ **Categories** — Organize parts by category
- 🚚 **Suppliers** — Manage supplier information
- 🛒 **Orders** — Create and track customer orders
- 📊 **Dashboard** — Live stats: total parts, low stock alerts, recent orders
- 🔍 **Search** — Filter parts by name, number or description

## 🏃 Running Locally

### Prerequisites
- Java 17+
- Maven 3.6+

### Steps
```bash
# Clone the repo
git clone https://github.com/INFANT13/spare-parts-management.git
cd spare-parts-management

# Run with H2 (in-memory, no setup needed)
mvn spring-boot:run

# Open browser
http://localhost:8080
```

### Using MySQL
Set these environment variables or update `application.properties`:
```
DB_URL=jdbc:mysql://localhost:3306/spare_parts_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
DB_USER=root
DB_PASS=your_password
DB_DRIVER=com.mysql.cj.jdbc.Driver
```
Then run `database/schema.sql` in MySQL Workbench.

## 🌐 Live Demo
Deployed on Railway — [View Live](#)

## 📁 Project Structure

```
spare-parts-management/
├── src/
│   ├── main/
│   │   ├── java/com/example/spareparts/
│   │   │   ├── controller/     # REST API controllers
│   │   │   ├── model/          # JPA entities
│   │   │   ├── repository/     # Spring Data repositories
│   │   │   └── service/        # Business logic
│   │   └── resources/
│   │       ├── static/         # Frontend (HTML, CSS, JS)
│   │       └── application.properties
├── database/
│   └── schema.sql              # MySQL schema + sample data
├── Procfile                    # Railway/Render deployment
├── railway.toml                # Railway config
└── pom.xml
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/parts` | Get all spare parts |
| POST | `/api/parts` | Add new spare part |
| PUT | `/api/parts/{id}` | Update spare part |
| DELETE | `/api/parts/{id}` | Delete spare part |
| GET | `/api/categories` | Get all categories |
| GET | `/api/suppliers` | Get all suppliers |
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Create new order |
