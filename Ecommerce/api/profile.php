<?php
require_once '../config.php';
require_once '../includes/classes/User.php';

header('Content-Type: application/json');

// Check if user is logged in
if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// Verify CSRF token for non-GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    $headers = getallheaders();
    if (!isset($headers['X-CSRF-Token']) || !verifyCSRFToken($headers['X-CSRF-Token'])) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Invalid CSRF token']);
        exit;
    }
}

$user = new User();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $action = $_GET['action'] ?? 'profile';

        switch ($action) {
            case 'profile':
                $currentUser = getCurrentUser();
                if ($currentUser) {
                    echo json_encode([
                        'success' => true,
                        'user' => array_diff_key($currentUser, ['password' => ''])
                    ]);
                } else {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'User not found']);
                }
                break;

            case 'addresses':
                $result = $user->getAddresses($_SESSION['user_id']);
                echo json_encode($result);
                break;

            default:
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Invalid action']);
                break;
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        $action = $_GET['action'] ?? '';

        switch ($action) {
            case 'update':
                if (empty($data)) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'No data provided']);
                    exit;
                }

                $result = $user->updateProfile($_SESSION['user_id'], $data);
                echo json_encode($result);
                break;

            case 'address':
                if (!isset($data['address_type'], $data['street_address'], $data['city'], 
                          $data['state'], $data['postal_code'], $data['country'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
                    exit;
                }

                $result = $user->updateAddress($_SESSION['user_id'], $data);
                echo json_encode($result);
                break;

            case 'avatar':
                if (!isset($_FILES['avatar'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'No file uploaded']);
                    exit;
                }

                $file = $_FILES['avatar'];
                $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
                $maxSize = 5 * 1024 * 1024; // 5MB

                if (!in_array($file['type'], $allowedTypes)) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Invalid file type']);
                    exit;
                }

                if ($file['size'] > $maxSize) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'File too large']);
                    exit;
                }

                $fileName = uniqid() . '_' . basename($file['name']);
                $uploadPath = '../uploads/avatars/' . $fileName;

                if (!is_dir('../uploads/avatars')) {
                    mkdir('../uploads/avatars', 0777, true);
                }

                if (move_uploaded_file($file['tmp_name'], $uploadPath)) {
                    $result = $user->updateProfile($_SESSION['user_id'], [
                        'avatar' => 'uploads/avatars/' . $fileName
                    ]);
                    echo json_encode($result);
                } else {
                    http_response_code(500);
                    echo json_encode(['success' => false, 'message' => 'Failed to upload file']);
                }
                break;

            default:
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Invalid action']);
                break;
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
} 