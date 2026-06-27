
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `status` enum('new','processing','completed','cancelled') DEFAULT 'new',
  `order_date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `orders` (`id`, `user_id`, `total_price`, `status`, `order_date`) VALUES
(1, 4, 481950.00, 'new', '2026-06-16 19:22:54');


CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `product_price` decimal(10,2) NOT NULL,
  `product_image` varchar(255) DEFAULT NULL,
  `product_manufacturer` varchar(100) DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_price`, `product_image`, `product_manufacturer`, `quantity`) VALUES
(1, 1, 2, 'Беговая дорожка домашняя OXYGEN FITNESS SCANDIUM B', 35990.00, '/uploads/1781636270_6a319cae34186.png', 'OXYGEN FITNESS', 1),
(2, 1, 3, 'Беговая дорожка Svensson Industrial Base T55 (LED)', 139990.00, '/uploads/1781636329_6a319ce9961ec.png', 'Svensson Industrial', 3),
(3, 1, 1, 'Беговая дорожка Carbon Fitness T200 SLIM', 25990.00, '/uploads/1781636181_6a319c55d6f4f.png', 'Carbon Fitness', 1);


CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `category` varchar(50) DEFAULT 'treadmills',
  `material` varchar(100) DEFAULT NULL,
  `manufacturer` varchar(100) DEFAULT NULL,
  `max_speed` varchar(50) DEFAULT NULL,
  `motor_power` varchar(50) DEFAULT NULL,
  `incline` varchar(50) DEFAULT NULL,
  `max_user_weight` varchar(50) DEFAULT NULL,
  `display` varchar(100) DEFAULT NULL,
  `folding` varchar(20) DEFAULT NULL,
  `resistance_type` varchar(50) DEFAULT NULL,
  `flywheel_weight` varchar(50) DEFAULT NULL,
  `seat_adjustment` varchar(50) DEFAULT NULL,
  `stride_length` varchar(50) DEFAULT NULL,
  `steps_count` varchar(50) DEFAULT NULL,
  `bar_length` varchar(50) DEFAULT NULL,
  `bar_diameter` varchar(50) DEFAULT NULL,
  `weight_type` varchar(50) DEFAULT NULL,
  `max_load` varchar(50) DEFAULT NULL,
  `includes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `products` (`id`, `name`, `description`, `price`, `image`, `category`, `material`, `manufacturer`, `max_speed`, `motor_power`, `incline`, `max_user_weight`, `display`, `folding`, `resistance_type`, `flywheel_weight`, `seat_adjustment`, `stride_length`, `steps_count`, `bar_length`, `bar_diameter`, `weight_type`, `max_load`, `includes`, `created_at`) VALUES
(1, 'Беговая дорожка Carbon Fitness T200 SLIM', 'ARBON FITNESS T200 SLIM – отличное решение для любителей заниматься бегом в домашних условиях.', 25990.00, '/uploads/1781636181_6a319c55d6f4f.png', 'treadmills', 'Сталь 3 мм', 'Carbon Fitness', '16 км/ч', '2.5 л.с.', '0-10% (ручной)', '120 кг', '5\" LED дисплей', 'Нет', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 18:27:12'),
(2, 'Беговая дорожка домашняя OXYGEN FITNESS SCANDIUM B', 'Погружайтесь в мир фитнеса с беговой дорожкой OXYGEN FITNESS SCANDIUM B, которая объединяет в себе инновационные технологии и непревзойденный комфорт.', 35990.00, '/uploads/1781636270_6a319cae34186.png', 'treadmills', 'Сталь, алюминий, противоударный пластик', 'OXYGEN FITNESS', '22 км/ч', '4.5 л.с.', '0-15% (электро)', '150 кг', '7\" ЖК-дисплей, пульсометр', 'Да', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 18:27:12'),
(3, 'Беговая дорожка Svensson Industrial Base T55 (LED)', 'Беговая дорожка Svensson Industrial Base T55 (LED) относится к классу легкокоммерческих и рассчитана на эксплуатацию', 139990.00, '/uploads/1781636329_6a319ce9961ec.png', 'treadmills', 'Авиационный алюминий', 'Svensson Industrial', '25 км/ч', '5.5 л.с.', '0-20% (электро)', '160 кг', '10\" сенсорный, Wi-Fi, Bluetooth', 'Да', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 18:27:12'),
(5, 'Велотренажер Carbon Fitness U308', 'CARBON FITNESS U308 - полнофункциональный велотренажер с магнитной системой нагружения для домашнего применения.', 24990.00, '/uploads/1781636396_6a319d2ca798d.png', 'bikes', 'Закаленная сталь (хром)', 'Carbon Fitness ', NULL, NULL, NULL, '', '', NULL, 'Ременная', '8 кг', 'Горизонтальная + вертикальная', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 18:45:03'),
(6, 'Велоэргометр Oxygen Jet Star', 'OXYGEN Jet Star относится к классу \"A\" современных велоэргометров - высокий уровень продукции подтвержден соответствую', 47990.00, '/uploads/1781636483_6a319d8398c2e.png', 'bikes', 'Сталь, алюминий, противоударный пластик', 'Oxygen Jet Star', NULL, NULL, NULL, '', '', NULL, 'Магнитная', '8 кг', 'Вертикальная (8 уровней)', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 18:45:36'),
(7, 'Аэробайк BRONZE GYM A1000M PRO TURBO', 'Тренд последних лет в мире функциональных тренировок – это велотренажеры Air Bike.', 118990.00, '/uploads/1781636561_6a319dd1a33c3.jpg', 'bikes', 'Авиационный алюминий', 'BEGER Fitness', NULL, NULL, NULL, '', '', NULL, 'Магнитная + ременная', '22 кг', 'Горизонтальная + вертикальная', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-06-16 19:02:53'),
(8, 'Эллиптический тренажер домашний OXYGEN FITNESS CASCADE M', 'Эллиптический тренажер OXYGEN FITNESS CASCADE M — это идеальный выбор для тех, кто хочет организовать эффективные тренировки в домашних условиях.', 39990.00, '/uploads/1781636652_6a319e2c14355.jpg', 'ellipticals', 'Сталь 3 мм', 'OXYGEN FITNESS', NULL, NULL, NULL, '', '', NULL, '', '', NULL, '46 см', '16 уровней', NULL, NULL, NULL, NULL, NULL, '2026-06-16 19:04:33'),
(9, 'Эллиптический тренажер CardioPower E420', 'Эллиптический тренажер CardioPower E420 – модель с эргономичным дизайном и технологией движения педалей Parallel Stride', 57900.00, '/uploads/1781636707_6a319e63c1e31.png', 'ellipticals', 'Сталь, алюминий, противоударный пластик', 'CardioPower', NULL, NULL, NULL, '', '', NULL, '', '', NULL, '51 см', '24 уровня', NULL, NULL, NULL, NULL, NULL, '2026-06-16 19:05:32'),
(10, 'Эллиптический тренажер OXYGEN FITNESS E700 PRO', 'Эллиптический тренажер OXYGEN FITNESS E700 PRO — это надежный компаньон для ваших кардиотренировок.', 154990.00, '/uploads/1781636788_6a319eb41668f.png', 'ellipticals', 'Авиационный алюминий', 'BEGER Fitness', NULL, NULL, NULL, '', '', NULL, '', '', NULL, '56 см', '32 уровня', NULL, NULL, NULL, NULL, NULL, '2026-06-16 19:06:39'),
(11, 'Штанга олимпийская  20 кг + блины 50 кг', 'Олимпийская штанга из прочного плава металлов', 11990.00, '/uploads/1781636959_6a319f5fb0565.jpg', 'weights', 'Закаленная сталь (хром)', 'BEGER Fitness', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '220 см', '30 мм', 'Разборные блины', '40 кг (пара)', 'Штанга 20 кг + блины 5 кг', '2026-06-16 19:10:03'),
(12, 'Диск олимпийский обрезиненный черный BRONZE GYM 1,25 кг.', 'Коллекция дисков от бренда профессионального фитнес-оборудования Bronze Gym изготовлена из чугуна. Читать', 790.00, '/uploads/1781637088_6a319fe0d2fac.png', 'weights', 'Алюминиевый сплав', 'BRONZE GYM', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '35 см', '28 мм', 'Олимпийские блины', '40 кг (пара)', 'олимпийские блины 1.25 кг', '2026-06-16 19:13:06'),
(13, 'Гантели гексагональные обрезиненные от 1 кг до 50 кг', 'Уникальный дизайн сделал эти гантели короче обычных и более удобными в обращении.', 1590.00, '/uploads/1781637257_6a31a089232e5.png', 'weights', 'Сталь, алюминий, противоударный пластик', 'BEGER Fitness', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '45 см', '25 мм', 'Гантели', '1 - 5кг', 'комплект гантелей на выбор', '2026-06-16 19:15:31');

CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100)
);


CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `login` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `users` (`id`, `login`, `password`, `name`, `role`, `created_at`) VALUES
(1, 'admin', 'e10adc3949ba59abbe56e057f20f883e', 'Администратор', 'admin', '2026-06-16 18:27:12'),
(2, 'user', '5f4dcc3b5aa765d61d8327deb882cf99', 'Пользователь', 'user', '2026-06-16 18:27:12'),
(3, 'vika5252', 'e10adc3949ba59abbe56e057f20f883e', 'Вика', 'user', '2026-06-16 19:21:33'),
(4, 'egi4', '25d55ad283aa400af464c76d713c07ad', 'Егор', 'user', '2026-06-16 19:22:33');

ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `login` (`login`);

ALTER TABLE orders
ADD employee_id INT NULL;

ALTER TABLE orders
ADD CONSTRAINT fk_orders_employee
FOREIGN KEY (employee_id)
REFERENCES employees(id)
ON DELETE SET NULL;


ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;


ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;


ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;
COMMIT;

