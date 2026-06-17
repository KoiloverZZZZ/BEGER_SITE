<?php
// api/auth.php
require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (isset($data['action'])) {
        // Логин
        if ($data['action'] === 'login') {
            $stmt = $pdo->prepare("SELECT id, login, name, role FROM users WHERE login = ? AND password = MD5(?)");
            $stmt->execute([$data['login'], $data['password']]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                echo json_encode(['success' => true, 'user' => $user]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Неверный логин или пароль']);
            }
        }
        // Регистрация
        elseif ($data['action'] === 'register') {
            $stmt = $pdo->prepare("SELECT id FROM users WHERE login = ?");
            $stmt->execute([$data['login']]);
            if ($stmt->fetch()) {
                echo json_encode(['success' => false, 'error' => 'Пользователь с таким логином уже существует']);
                exit();
            }
            
            $stmt = $pdo->prepare("INSERT INTO users (login, password, name) VALUES (?, MD5(?), ?)");
            if ($stmt->execute([$data['login'], $data['password'], $data['name']])) {
                echo json_encode(['success' => true]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Ошибка регистрации']);
            }
        }
    }
}
?>