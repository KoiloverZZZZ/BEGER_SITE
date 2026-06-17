-- database.sql
CREATE DATABASE IF NOT EXISTS beger_store;
USE beger_store;

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица товаров
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(255),
    material VARCHAR(100),
    diameter VARCHAR(50),
    width VARCHAR(50),
    offset VARCHAR(50),
    pcd VARCHAR(50),
    color VARCHAR(50),
    weight VARCHAR(50),
    manufacturer VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица заказов
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('new', 'processing', 'completed', 'cancelled') DEFAULT 'new',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Таблица товаров в заказе
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    product_price DECIMAL(10,2) NOT NULL,
    product_image VARCHAR(255),
    product_manufacturer VARCHAR(100),
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Вставляем тестовые данные
INSERT INTO users (login, password, name, role) VALUES
('admin', MD5('123456'), 'Админ', 'admin'),
('user', MD5('password'), 'Пользователь', 'user');

INSERT INTO products (name, description, price, image, material, diameter, width, offset, pcd, color, weight, manufacturer) VALUES
('Многофункциональная силовая рама BEGER-PRO', 'Профессиональная силовая рама для тяжелых тренировок. Выдерживает нагрузку до 500 кг. В комплекте: турник, брусья, жимовая стойка, тросовый блок.', 89990, 'uploads/prod1.jpg', 'Сталь 3 мм', '220 см', '150 см', 'стандарт', 'не применимо', 'Черный матовый', '85 кг', 'BEGER Fitness'),
('Скамья для жима с регулировкой BEGER-ELITE', 'Профессиональная скамья для жима лежа. 7 положений спинки, 5 положений сиденья.', 24990, 'uploads/prod2.jpg', 'Сталь 2.5 мм', '160 см', '70 см', 'стандарт', 'не применимо', 'Черный/Красный', '32 кг', 'BEGER Fitness'),
('Набор гантелей BEGER-STRONG 2-20 кг', 'Полный набор разборных гантелей от 2 до 20 кг с шагом 1 кг.', 8990, 'uploads/prod3.jpg', 'Чугун', 'кейс 45×30 см', '-', '-', '-', 'Хром/Черный', '44 кг', 'BEGER Fitness');