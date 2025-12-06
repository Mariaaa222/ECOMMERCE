<?php
require_once 'config/database.php';
session_start();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shop Coffee - BrewHub</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <main>
        <section class="products-hero">
            <div class="hero-content">
                <h1>Our Coffee Collection</h1>
                <p>Discover our carefully curated selection of premium coffee beans</p>
            </div>
        </section>

        <section class="products-filter">
            <div class="filter-container">
                <div class="filter-group">
                    <label for="roastLevel">Roast Level</label>
                    <select id="roastLevel">
                        <option value="">All Roasts</option>
                        <option value="Light">Light</option>
                        <option value="Medium">Medium</option>
                        <option value="Dark">Dark</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="origin">Origin</label>
                    <select id="origin">
                        <option value="">All Origins</option>
                        <option value="Ethiopia">Ethiopia</option>
                        <option value="Colombia">Colombia</option>
                        <option value="Indonesia">Indonesia</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="price">Price Range</label>
                    <select id="price">
                        <option value="">All Prices</option>
                        <option value="0-15">Under $15</option>
                        <option value="15-25">$15 - $25</option>
                        <option value="25+">Over $25</option>
                    </select>
                </div>
            </div>
        </section>

        <section class="products-grid">
            <div class="products-container" id="products-container">
                <!-- Products will be loaded dynamically via JavaScript -->
            </div>
        </section>
    </main>

    <?php include 'includes/footer.php'; ?>
    <script src="assets/js/products.js"></script>
</body>
</html> 