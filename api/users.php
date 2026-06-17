<?php
// api/users.php
require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT id, login, name, role FROM users WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        } else {
            $stmt = $pdo->query("SELECT id, login, name, role FROM users");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $stmt = $pdo->prepare("SELECT id FROM users WHERE login = ?");
        $stmt->execute([$data['login']]);
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'error' => 'Пользователь с таким логином уже существует']);
            exit();
        }
        
        $stmt = $pdo->prepare("INSERT INTO users (login, password, name, role) VALUES (?, MD5(?), ?, ?)");
        $password = isset($data['password']) ? $data['password'] : '123456';
        $role = isset($data['role']) ? $data['role'] : 'user';
        
        if ($stmt->execute([$data['login'], $password, $data['name'], $role])) {
            $id = $pdo->lastInsertId();
            echo json_encode(['success' => true, 'user' => ['id' => $id, 'login' => $data['login'], 'name' => $data['name'], 'role' => $role]]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка создания пользователя']);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'error' => 'ID не указан']);
            break;
        }
        
        $fields = [];
        $params = [];
        
        if (isset($data['name'])) {
            $fields[] = "name = ?";
            $params[] = $data['name'];
        }
        if (isset($data['login'])) {
            $fields[] = "login = ?";
            $params[] = $data['login'];
        }
        if (isset($data['role'])) {
            $fields[] = "role = ?";
            $params[] = $data['role'];
        }
        if (isset($data['password']) && !empty($data['password'])) {
            $fields[] = "password = MD5(?)";
            $params[] = $data['password'];
        }
        
        if (empty($fields)) {
            echo json_encode(['success' => false, 'error' => 'Нет данных для обновления']);
            break;
        }
        
        $params[] = $id;
        $stmt = $pdo->prepare("UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?");
        
        if ($stmt->execute($params)) {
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
        
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Ошибка удаления']);
        }
        break;
}
?>