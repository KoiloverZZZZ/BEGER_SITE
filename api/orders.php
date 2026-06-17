<?php
// api/orders.php
require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['user_id'])) {
            $stmt = $pdo->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC");
            $stmt->execute([$_GET['user_id']]);
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($orders as &$order) {
                $stmt2 = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
                $stmt2->execute([$order['id']]);
                $order['items'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
            }
            echo json_encode($orders);
        } elseif (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $order = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($order) {
                $stmt2 = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
                $stmt2->execute([$order['id']]);
                $order['items'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
            }
            echo json_encode($order);
        } else {
            $stmt = $pdo->query("SELECT * FROM orders ORDER BY order_date DESC");
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($orders as &$order) {
                $stmt2 = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
                $stmt2->execute([$order['id']]);
                $order['items'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
            }
            echo json_encode($orders);
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $pdo->beginTransaction();
        
        try {
            $stmt = $pdo->prepare("INSERT INTO orders (user_id, total_price, status) VALUES (?, ?, 'new')");
            $stmt->execute([$data['user_id'], $data['total_price']]);
            $orderId = $pdo->lastInsertId();
            
            $stmt2 = $pdo->prepare("INSERT INTO order_items (order_id, product_id, product_name, product_price, product_image, product_manufacturer, quantity) 
                                    VALUES (?, ?, ?, ?, ?, ?, ?)");
            
            foreach ($data['items'] as $item) {
                $stmt2->execute([
                    $orderId,
                    $item['id'],
                    $item['name'],
                    $item['price'],
                    $item['image'],
                    $item['manufacturer'],
                    $item['quantity']
                ]);
            }
            
            $pdo->commit();
            echo json_encode(['success' => true, 'order' => ['id' => $orderId]]);
            
        } catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'error' => 'ID не указан']);
            break;
        }
        
        $stmt = $pdo->prepare("UPDATE orders SET status = ? WHERE id = ?");
        if ($stmt->execute([$data['status'], $id])) {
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
        
        $stmt = $pdo->prepare("DELETE FROM orders WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка удаления']);
        }
        break;
}
?>