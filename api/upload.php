<?php
// api/upload.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Убедитесь, что путь правильный (относительно корня сайта)
$targetDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/';

// Если сайт в папке beger, то путь другой:
// $targetDir = $_SERVER['DOCUMENT_ROOT'] . '/beger/uploads/';

if (!file_exists($targetDir)) {
    mkdir($targetDir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['image'])) {
    $file = $_FILES['image'];
    
    // Генерируем уникальное имя (как в блоге)
    $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = time() . '_' . uniqid() . '.' . $fileExtension;
    $targetFile = $targetDir . $fileName;
    
    // Проверка типа файла
    $allowedTypes = ['jpg', 'jpeg', 'png', 'gif'];
    $allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
    
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    if (!in_array($fileExtension, $allowedTypes) || !in_array($mime, $allowedMimes)) {
        echo json_encode(['success' => false, 'error' => 'Только JPG, JPEG, PNG, GIF']);
        exit();
    }
    
    // Проверка размера
    if ($file['size'] > 5 * 1024 * 1024) {
        echo json_encode(['success' => false, 'error' => 'Файл слишком большой (макс. 5MB)']);
        exit();
    }
    
    // Перемещаем файл
    if (move_uploaded_file($file['tmp_name'], $targetFile)) {
        // Определяем путь для сохранения в БД
        $webPath = '/uploads/' . $fileName;
        // Если сайт в папке beger:
        // $webPath = '/beger/uploads/' . $fileName;
        
        echo json_encode(['success' => true, 'url' => $webPath]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка загрузки файла']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Файл не получен']);
}
?>