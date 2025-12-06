<?php
require_once '../config/database.php';

// Get filter parameters
$roastLevel = $_GET['roastLevel'] ?? '';
$origin = $_GET['origin'] ?? '';
$price = $_GET['price'] ?? '';

// Build the query
$query = "SELECT * FROM products WHERE 1=1";
$params = array();

if (!empty($roastLevel)) {
    $query .= " AND roast_level = ?";
    $params[] = $roastLevel;
}

if (!empty($origin)) {
    $query .= " AND origin_country = ?";
    $params[] = $origin;
}

if (!empty($price)) {
    switch ($price) {
        case '0-15':
            $query .= " AND price < 15";
            break;
        case '15-25':
            $query .= " AND price BETWEEN 15 AND 25";
            break;
        case '25+':
            $query .= " AND price > 25";
            break;
    }
}

try {
    $stmt = $conn->prepare($query);
    if (!empty($params)) {
        $stmt->execute($params);
    } else {
        $stmt->execute();
    }
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Send JSON response
    header('Content-Type: application/json');
    echo json_encode($products);
} catch (PDOException $e) {
    // Send error response
    header('HTTP/1.1 500 Internal Server Error');
    echo json_encode(['error' => 'Error fetching products: ' . $e->getMessage()]);
}
?> 