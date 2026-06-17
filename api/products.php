<?php
// api/products.php
require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        } else {
            $stmt = $pdo->query("SELECT * FROM products ORDER BY id");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $stmt = $pdo->prepare("INSERT INTO products (
            name, description, price, image, category, material, manufacturer,
            max_speed, motor_power, incline, max_user_weight, display, folding,
            resistance_type, flywheel_weight, seat_adjustment,
            stride_length, steps_count,
            bar_length, bar_diameter, weight_type, max_load, includes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        
        if ($stmt->execute([
            $data['name'],
            $data['description'],
            $data['price'],
            $data['image'] ?? '',
            $data['category'] ?? 'treadmills',
            $data['material'] ?? '',
            $data['manufacturer'] ?? 'BEGER Fitness',
            $data['max_speed'] ?? null,
            $data['motor_power'] ?? null,
            $data['incline'] ?? null,
            $data['max_user_weight'] ?? null,
            $data['display'] ?? null,
            $data['folding'] ?? null,
            $data['resistance_type'] ?? null,
            $data['flywheel_weight'] ?? null,
            $data['seat_adjustment'] ?? null,
            $data['stride_length'] ?? null,
            $data['steps_count'] ?? null,
            $data['bar_length'] ?? null,
            $data['bar_diameter'] ?? null,
            $data['weight_type'] ?? null,
            $data['max_load'] ?? null,
            $data['includes'] ?? null
        ])) {
            $id = $pdo->lastInsertId();
            echo json_encode(['success' => true, 'product' => ['id' => $id] + $data]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка создания товара']);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'error' => 'ID не указан']);
            break;
        }
        
        $stmt = $pdo->prepare("UPDATE products SET 
            name = ?, description = ?, price = ?, image = ?, category = ?, material = ?, manufacturer = ?,
            max_speed = ?, motor_power = ?, incline = ?, max_user_weight = ?, display = ?, folding = ?,
            resistance_type = ?, flywheel_weight = ?, seat_adjustment = ?,
            stride_length = ?, steps_count = ?,
            bar_length = ?, bar_diameter = ?, weight_type = ?, max_load = ?, includes = ?
            WHERE id = ?");
        
        if ($stmt->execute([
            $data['name'],
            $data['description'],
            $data['price'],
            $data['image'] ?? '',
            $data['category'] ?? 'treadmills',
            $data['material'] ?? '',
            $data['manufacturer'] ?? 'BEGER Fitness',
            $data['max_speed'] ?? null,
            $data['motor_power'] ?? null,
            $data['incline'] ?? null,
            $data['max_user_weight'] ?? null,
            $data['display'] ?? null,
            $data['folding'] ?? null,
            $data['resistance_type'] ?? null,
            $data['flywheel_weight'] ?? null,
            $data['seat_adjustment'] ?? null,
            $data['stride_length'] ?? null,
            $data['steps_count'] ?? null,
            $data['bar_length'] ?? null,
            $data['bar_diameter'] ?? null,
            $data['weight_type'] ?? null,
            $data['max_load'] ?? null,
            $data['includes'] ?? null,
            $id
        ])) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка обновления']);
        }
        break;
        
    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if (!$id) {
            echo json_encode(['success' => false, 'error' => 'ID не указан']);
            break;
        }
        
        $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка удаления']);
        }
        break;
}
?>