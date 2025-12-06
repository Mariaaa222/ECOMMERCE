<?php
require_once '../config/database.php';
require_once 'products.php';

class Orders {
    private $conn;
    private $products;
    
    public function __construct($conn) {
        $this->conn = $conn;
        $this->products = new Products($conn);
    }
    
    public function createOrder($userId, $items) {
        try {
            $this->conn->begin_transaction();
            
            // Calculate total amount
            $totalAmount = 0;
            foreach ($items as $item) {
                $product = $this->products->getProductById($item['product_id']);
                if (!$product) {
                    throw new Exception("Product not found");
                }
                
                if ($product['stock'] < $item['quantity']) {
                    throw new Exception("Insufficient stock for product: " . $product['name']);
                }
                
                $totalAmount += $product['price'] * $item['quantity'];
            }
            
            // Create order
            $stmt = $this->conn->prepare("INSERT INTO orders (user_id, total_amount) VALUES (?, ?)");
            $stmt->bind_param("id", $userId, $totalAmount);
            
            if (!$stmt->execute()) {
                throw new Exception("Failed to create order");
            }
            
            $orderId = $this->conn->insert_id;
            
            // Add order items and update stock
            foreach ($items as $item) {
                $product = $this->products->getProductById($item['product_id']);
                
                // Insert order item
                $stmt = $this->conn->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
                $stmt->bind_param("iiid", $orderId, $item['product_id'], $item['quantity'], $product['price']);
                
                if (!$stmt->execute()) {
                    throw new Exception("Failed to add order item");
                }
                
                // Update stock
                if (!$this->products->updateStock($item['product_id'], $item['quantity'])) {
                    throw new Exception("Failed to update stock");
                }
            }
            
            $this->conn->commit();
            return ['success' => true, 'order_id' => $orderId];
            
        } catch (Exception $e) {
            $this->conn->rollback();
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }
    
    public function getOrderById($orderId, $userId = null) {
        $sql = "SELECT o.*, u.username FROM orders o 
                JOIN users u ON o.user_id = u.id 
                WHERE o.id = ?";
        
        if ($userId !== null) {
            $sql .= " AND o.user_id = ?";
        }
        
        $stmt = $this->conn->prepare($sql);
        
        if ($userId !== null) {
            $stmt->bind_param("ii", $orderId, $userId);
        } else {
            $stmt->bind_param("i", $orderId);
        }
        
        $stmt->execute();
        $order = $stmt->get_result()->fetch_assoc();
        
        if ($order) {
            // Get order items
            $stmt = $this->conn->prepare("
                SELECT oi.*, p.name, p.image_url 
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = ?
            ");
            $stmt->bind_param("i", $orderId);
            $stmt->execute();
            $order['items'] = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        }
        
        return $order;
    }
    
    public function getUserOrders($userId, $limit = null, $offset = 0) {
        $sql = "SELECT o.*, COUNT(oi.id) as item_count 
                FROM orders o
                LEFT JOIN order_items oi ON o.id = oi.order_id
                WHERE o.user_id = ?
                GROUP BY o.id
                ORDER BY o.created_at DESC";
                
        if ($limit !== null) {
            $sql .= " LIMIT ? OFFSET ?";
        }
        
        $stmt = $this->conn->prepare($sql);
        
        if ($limit !== null) {
            $stmt->bind_param("iii", $userId, $limit, $offset);
        } else {
            $stmt->bind_param("i", $userId);
        }
        
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    
    public function updateOrderStatus($orderId, $status) {
        $stmt = $this->conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
        $stmt->bind_param("si", $status, $orderId);
        
        return $stmt->execute();
    }
    
    public function cancelOrder($orderId, $userId) {
        try {
            $this->conn->begin_transaction();
            
            // Get order and verify ownership
            $order = $this->getOrderById($orderId, $userId);
            if (!$order) {
                throw new Exception("Order not found");
            }
            
            if ($order['status'] !== 'pending') {
                throw new Exception("Cannot cancel order in current status");
            }
            
            // Restore stock
            foreach ($order['items'] as $item) {
                $stmt = $this->conn->prepare("UPDATE products SET stock = stock + ? WHERE id = ?");
                $stmt->bind_param("ii", $item['quantity'], $item['product_id']);
                
                if (!$stmt->execute()) {
                    throw new Exception("Failed to restore stock");
                }
            }
            
            // Update order status
            if (!$this->updateOrderStatus($orderId, 'cancelled')) {
                throw new Exception("Failed to update order status");
            }
            
            $this->conn->commit();
            return ['success' => true];
            
        } catch (Exception $e) {
            $this->conn->rollback();
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }
}
?> 