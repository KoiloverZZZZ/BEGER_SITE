<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$targetDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/';


if (!file_exists($targetDir)) {
    mkdir($targetDir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['image'])) {
    $file = $_FILES['image'];
    
    $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = time() . '_' . uniqid() . '.' . $fileExtension;
    $targetFile = $targetDir . $fileName;
    
    $allowedTypes = ['jpg', 'jpeg', 'png', 'gif'];
    $allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
    
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    if (!in_array($fileExtension, $allowedTypes) || !in_array($mime, $allowedMimes)) {
        echo json_encode(['success' => false, 'error' => 'Только JPG, JPEG, PNG, GIF']);
        exit();
    }
    
    if ($file['size'] > 5 * 1024 * 1024) {
        echo json_encode(['success' => false, 'error' => 'Файл слишком большой (макс. 5MB)']);
        exit();
    }
    
    if (move_uploaded_file($file['tmp_name'], $targetFile)) {
        $webPath = '/uploads/' . $fileName;
        
        echo json_encode(['success' => true, 'url' => $webPath]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка загрузки файла']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Файл не получен']);
}
?>