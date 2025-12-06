<?php
require_once __DIR__ . '/../../config.php';

class User {
    private $conn;
    private $data;

    public function __construct($userData = null) {
        $this->conn = getDBConnection();
        $this->data = $userData;
    }

    // Register a new user
    public function register($name, $email, $password) {
        try {
            // Check if email already exists
            $stmt = $this->conn->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            if ($stmt->fetch()) {
                return ['success' => false, 'message' => 'Email already exists'];
            }

            // Hash password
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

            // Insert new user
            $stmt = $this->conn->prepare("
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([$name, $email, $hashedPassword]);

            return [
                'success' => true,
                'message' => 'Registration successful',
                'user_id' => $this->conn->lastInsertId()
            ];
        } catch (PDOException $e) {
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Registration failed'];
        }
    }

    // Login user
    public function login($email, $password) {
        try {
            $stmt = $this->conn->prepare("
                SELECT id, name, email, password, role 
                FROM users 
                WHERE email = ?
            ");
            $stmt->execute([$email]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($user && password_verify($password, $user['password'])) {
                // Create session
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_role'] = $user['role'];

                // Create session record
                $token = bin2hex(random_bytes(32));
                $stmt = $this->conn->prepare("
                    INSERT INTO user_sessions (user_id, session_token, ip_address, user_agent, expires_at)
                    VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))
                ");
                $stmt->execute([
                    $user['id'],
                    $token,
                    $_SERVER['REMOTE_ADDR'],
                    $_SERVER['HTTP_USER_AGENT']
                ]);

                return [
                    'success' => true,
                    'message' => 'Login successful',
                    'user' => array_diff_key($user, ['password' => ''])
                ];
            }

            return ['success' => false, 'message' => 'Invalid credentials'];
        } catch (PDOException $e) {
            error_log("Login error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Login failed'];
        }
    }

    // Logout user
    public function logout() {
        try {
            if (isset($_SESSION['user_id'])) {
                // Remove session records
                $stmt = $this->conn->prepare("
                    DELETE FROM user_sessions 
                    WHERE user_id = ? AND ip_address = ?
                ");
                $stmt->execute([$_SESSION['user_id'], $_SERVER['REMOTE_ADDR']]);
            }

            // Clear session
            session_destroy();
            return ['success' => true, 'message' => 'Logout successful'];
        } catch (PDOException $e) {
            error_log("Logout error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Logout failed'];
        }
    }

    // Update user profile
    public function updateProfile($userId, $data) {
        try {
            $allowedFields = ['name', 'avatar'];
            $updates = [];
            $params = [];

            foreach ($data as $field => $value) {
                if (in_array($field, $allowedFields)) {
                    $updates[] = "$field = ?";
                    $params[] = $value;
                }
            }

            if (empty($updates)) {
                return ['success' => false, 'message' => 'No valid fields to update'];
            }

            $params[] = $userId;
            $stmt = $this->conn->prepare("
                UPDATE users 
                SET " . implode(', ', $updates) . "
                WHERE id = ?
            ");
            $stmt->execute($params);

            return ['success' => true, 'message' => 'Profile updated successfully'];
        } catch (PDOException $e) {
            error_log("Profile update error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Profile update failed'];
        }
    }

    // Add or update user address
    public function updateAddress($userId, $addressData) {
        try {
            // Check if address exists
            $stmt = $this->conn->prepare("
                SELECT id FROM user_addresses 
                WHERE user_id = ? AND address_type = ?
            ");
            $stmt->execute([$userId, $addressData['address_type']]);
            $existingAddress = $stmt->fetch();

            if ($existingAddress) {
                // Update existing address
                $stmt = $this->conn->prepare("
                    UPDATE user_addresses 
                    SET street_address = ?, city = ?, state = ?, 
                        postal_code = ?, country = ?, is_default = ?
                    WHERE id = ?
                ");
                $stmt->execute([
                    $addressData['street_address'],
                    $addressData['city'],
                    $addressData['state'],
                    $addressData['postal_code'],
                    $addressData['country'],
                    $addressData['is_default'] ?? false,
                    $existingAddress['id']
                ]);
            } else {
                // Insert new address
                $stmt = $this->conn->prepare("
                    INSERT INTO user_addresses 
                    (user_id, address_type, street_address, city, state, postal_code, country, is_default)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ");
                $stmt->execute([
                    $userId,
                    $addressData['address_type'],
                    $addressData['street_address'],
                    $addressData['city'],
                    $addressData['state'],
                    $addressData['postal_code'],
                    $addressData['country'],
                    $addressData['is_default'] ?? false
                ]);
            }

            return ['success' => true, 'message' => 'Address updated successfully'];
        } catch (PDOException $e) {
            error_log("Address update error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Address update failed'];
        }
    }

    // Get user addresses
    public function getAddresses($userId) {
        try {
            $stmt = $this->conn->prepare("
                SELECT * FROM user_addresses 
                WHERE user_id = ?
                ORDER BY is_default DESC, created_at DESC
            ");
            $stmt->execute([$userId]);
            return [
                'success' => true,
                'addresses' => $stmt->fetchAll(PDO::FETCH_ASSOC)
            ];
        } catch (PDOException $e) {
            error_log("Get addresses error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Failed to fetch addresses'];
        }
    }

    // Request password reset
    public function requestPasswordReset($email) {
        try {
            $stmt = $this->conn->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if (!$user) {
                return ['success' => false, 'message' => 'Email not found'];
            }

            // Generate token
            $token = bin2hex(random_bytes(32));
            
            // Store token
            $stmt = $this->conn->prepare("
                INSERT INTO password_reset_tokens (user_id, token, expires_at)
                VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))
            ");
            $stmt->execute([$user['id'], $token]);

            // In a real application, send email with reset link
            // For now, just return the token
            return [
                'success' => true,
                'message' => 'Password reset link sent',
                'token' => $token
            ];
        } catch (PDOException $e) {
            error_log("Password reset request error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Password reset request failed'];
        }
    }

    // Reset password
    public function resetPassword($token, $newPassword) {
        try {
            $stmt = $this->conn->prepare("
                SELECT user_id 
                FROM password_reset_tokens 
                WHERE token = ? AND expires_at > NOW()
                ORDER BY created_at DESC 
                LIMIT 1
            ");
            $stmt->execute([$token]);
            $reset = $stmt->fetch();

            if (!$reset) {
                return ['success' => false, 'message' => 'Invalid or expired token'];
            }

            // Update password
            $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
            $stmt = $this->conn->prepare("
                UPDATE users SET password = ? WHERE id = ?
            ");
            $stmt->execute([$hashedPassword, $reset['user_id']]);

            // Delete used token
            $stmt = $this->conn->prepare("
                DELETE FROM password_reset_tokens WHERE token = ?
            ");
            $stmt->execute([$token]);

            return ['success' => true, 'message' => 'Password reset successful'];
        } catch (PDOException $e) {
            error_log("Password reset error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Password reset failed'];
        }
    }
} 