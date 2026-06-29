-- Create database if not exists
CREATE DATABASE IF NOT EXISTS spare_parts_db;
USE spare_parts_db;

-- 1. Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- 2. Create suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address VARCHAR(255)
);

-- 3. Create spare_parts table
CREATE TABLE IF NOT EXISTS spare_parts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    part_number VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    category_id INT,
    supplier_id INT,
    description TEXT,
    vehicle_compatibility VARCHAR(255),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

-- 4. Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_date DATETIME NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(20),
    total_amount DECIMAL(10, 2) NOT NULL
);

-- 5. Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    spare_part_id INT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (spare_part_id) REFERENCES spare_parts(id) ON DELETE SET NULL
);

-- Insert Sample Data
INSERT IGNORE INTO categories (id, name, description) VALUES
(1, 'Engine Components', 'Pistons, spark plugs, valves, gaskets, and engine assemblies'),
(2, 'Brake System', 'Brake pads, rotors, calipers, master cylinders, and brake fluid'),
(3, 'Electrical & Lighting', 'Batteries, alternators, starters, headlights, and wiring harnesses'),
(4, 'Suspension & Steering', 'Shock absorbers, struts, control arms, steering racks, and tie rods'),
(5, 'Transmission & Drivetrain', 'Clutch kits, gearboxes, drive shafts, and differentials'),
(6, 'Filters & Maintenance', 'Oil filters, air filters, cabin filters, spark plugs, and wiper blades');

INSERT IGNORE INTO suppliers (id, name, contact_person, email, phone, address) VALUES
(1, 'Apex Auto Parts Ltd.', 'John Doe', 'john.doe@apexautoparts.com', '+1-555-0199', '123 Industrial Parkway, Detroit, MI'),
(2, 'EuroDrive Spares Inc.', 'Maria Rossi', 'sales@eurodrivespares.com', '+44-20-7946-0958', '45 High St, Birmingham, UK'),
(3, 'Nippon Parts Co.', 'Kenji Sato', 'k.sato@nipponparts.jp', '+81-3-5555-0143', '2-1-1 Otemachi, Chiyoda-ku, Tokyo'),
(4, 'Global Filtration Corp.', 'Sarah Jenkins', 'sjenkins@globalfilter.com', '+1-555-0145', '789 Warehouse Rd, Houston, TX');

INSERT IGNORE INTO spare_parts (id, part_number, name, category_id, supplier_id, description, vehicle_compatibility, price, stock_quantity, low_stock_threshold) VALUES
(1, 'ENG-SPK-NGK-01', 'NGK Iridium Spark Plug', 1, 3, 'High-performance iridium spark plug for improved combustion and longevity.', 'Toyota Camry 2015-2022, Honda Accord 2016-2021', 12.50, 45, 10),
(2, 'BRK-PAD-BOS-05', 'Bosch QuietCast Brake Pads (Front)', 2, 1, 'Premium ceramic brake pads with shims for noise-free braking.', 'Ford F-150 2018-2023, Chevrolet Silverado 2019-2023', 45.99, 15, 5),
(3, 'ELC-BAT-OPT-35', 'Optima RedTop AGM Battery', 3, 1, 'Ultimate starting power, 800 CCA, leak-proof design.', 'Universal fit for most passenger cars & light trucks', 219.99, 4, 3),
(4, 'SUS-SHK-MON-12', 'Monroe OESpectrum Shock Absorber', 4, 2, 'Twin-technology active valve system for passenger safety and comfort.', 'BMW 3-Series (E90/E92) 2006-2013', 75.00, 8, 4),
(5, 'FLT-OIL-MOB-01', 'Mobil 1 Extended Performance Oil Filter', 6, 4, 'Provides long-life performance for today\'s longer drain intervals.', 'Honda Civic 2012-2023, Toyota Corolla 2010-2022', 9.99, 80, 15),
(6, 'ELC-ALT-DEN-02', 'Denso Remanufactured Alternator (130A)', 3, 3, 'High quality remanufactured alternator meeting strict OEM standards.', 'Honda CR-V 2012-2016', 165.50, 2, 2);
