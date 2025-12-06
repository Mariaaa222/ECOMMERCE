<?php
require_once '../config.php';
require_once '../includes/classes/User.php';

header('Content-Type: application/json');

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
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        $action = $_GET['action'] ?? '';

        switch ($action) {
            case 'register':
                if (!isset($data['name'], $data['email'], $data['password'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
                    exit;
                }

                $result = $user->register(
                    sanitize($data['name']),
                    sanitize($data['email']),
                    $data['password']
                );
                echo json_encode($result);
                break;

            case 'login':
                if (!isset($data['email'], $data['password'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
                    exit;
                }

                $result = $user->login(
                    sanitize($data['email']),
                    $data['password']
                );
                echo json_encode($result);
                break;

            case 'reset-request':
                if (!isset($data['email'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Email is required']);
                    exit;
                }

                $result = $user->requestPasswordReset(sanitize($data['email']));
                echo json_encode($result);
                break;

            case 'reset-password':
                if (!isset($data['token'], $data['password'])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
                    exit;
                }

                $result = $user->resetPassword(
                    sanitize($data['token']),
                    $data['password']
                );
                echo json_encode($result);
                break;

            default:
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Invalid action']);
                break;
        }
        break;

    case 'GET':
        $action = $_GET['action'] ?? '';

        switch ($action) {
            case 'check':
                $currentUser = getCurrentUser();
                echo json_encode([
                    'success' => true,
                    'isLoggedIn' => !empty($currentUser),
                    'user' => $currentUser ? array_diff_key($currentUser, ['password' => '']) : null
                ]);
                break;

            case 'logout':
                $result = $user->logout();
                echo json_encode($result);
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