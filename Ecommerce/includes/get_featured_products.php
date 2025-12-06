<?php
header('Content-Type: application/json');
require_once '../config/database.php';
require_once 'products.php';

try {
    $products = new Products($conn);
    $featuredProducts = $products->getFeaturedProducts();
    
    echo json_encode([
        'success' => true,
        'products' => $featuredProducts
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching featured products'
    ]);
}
?> 