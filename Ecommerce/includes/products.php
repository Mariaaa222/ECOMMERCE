<?php
require_once '../config/database.php';

class Products {
    private $conn;
    
    public function __construct($conn) {
        $this->conn = $conn;
    }
    
    public function getAllProducts($limit = null, $offset = 0) {
        $sql = "SELECT * FROM products ORDER BY created_at DESC";
        if ($limit !== null) {
            $sql .= " LIMIT ? OFFSET ?";
        }
        
        $stmt = $this->conn->prepare($sql);
        
        if ($limit !== null) {
            $stmt->bind_param("ii", $limit, $offset);
        }
        
        $stmt->execute();
        $result = $stmt->get_result();
        
        return $result->fetch_all(MYSQLI_ASSOC);
    }
    
    public function getFeaturedProducts($limit = 8) {
        $stmt = $this->conn->prepare("SELECT * FROM products WHERE featured = 1 ORDER BY created_at DESC LIMIT ?");
        $stmt->bind_param("i", $limit);
        $stmt->execute();
        $result = $stmt->get_result();
        
        return $result->fetch_all(MYSQLI_ASSOC);
    }
    
    public function getProductsByCategory($category, $limit = null, $offset = 0) {
        $sql = "SELECT * FROM products WHERE category = ? ORDER BY created_at DESC";
        if ($limit !== null) {
            $sql .= " LIMIT ? OFFSET ?";
        }
        
        $stmt = $this->conn->prepare($sql);
        
        if ($limit !== null) {
            $stmt->bind_param("sii", $category, $limit, $offset);
        } else {
            $stmt->bind_param("s", $category);
        }
        
        $stmt->execute();
        $result = $stmt->get_result();
        
        return $result->fetch_all(MYSQLI_ASSOC);
    }
    
    public function getProductById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        return $result->fetch_assoc();
    }
    
    public function searchProducts($query) {
        $search = "%{$query}%";
        $stmt = $this->conn->prepare("SELECT * FROM products WHERE name LIKE ? OR description LIKE ?");
        $stmt->bind_param("ss", $search, $search);
        $stmt->execute();
        $result = $stmt->get_result();
        
        return $result->fetch_all(MYSQLI_ASSOC);
    }
    
    public function addProduct($data) {
        $stmt = $this->conn->prepare("INSERT INTO products (name, description, price, stock, image_url, category) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssdiis", $data['name'], $data['description'], $data['price'], $data['stock'], $data['image_url'], $data['category']);
        
        return $stmt->execute();
    }
    
    public function updateProduct($id, $data) {
        $sql = "UPDATE products SET ";
        $types = "";
        $params = [];
        
        foreach ($data as $key => $value) {
            $sql .= "$key = ?, ";
            switch ($key) {
                case 'price':
                    $types .= "d";
                    break;
                case 'stock':
                    $types .= "i";
                    break;
                default:
                    $types .= "s";
            }
            $params[] = $value;
        }
        
        $sql = rtrim($sql, ", ");
        $sql .= " WHERE id = ?";
        $types .= "i";
        $params[] = $id;
        
        $stmt = $this->conn->prepare($sql);
        $stmt->bind_param($types, ...$params);
        
        return $stmt->execute();
    }
    
    public function deleteProduct($id) {
        $stmt = $this->conn->prepare("DELETE FROM products WHERE id = ?");
        $stmt->bind_param("i", $id);
        
        return $stmt->execute();
    }
    
    public function updateStock($id, $quantity) {
        $stmt = $this->conn->prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?");
        $stmt->bind_param("iii", $quantity, $id, $quantity);
        
        return $stmt->execute();
    }
}
?> 