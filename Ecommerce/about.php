<?php
require_once 'config/database.php';
session_start();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Our Story - BrewHub</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <main>
        <section class="about-hero">
            <div class="hero-content">
                <h1>Our Story</h1>
                <p>Crafting exceptional coffee experiences since 2010</p>
            </div>
        </section>

        <section class="about-content">
            <div class="about-section">
                <div class="about-text">
                    <h2>Our Journey</h2>
                    <p>Founded in 2010, BrewHub began as a small coffee cart in downtown Seattle. Our founder, Sarah Chen, had a vision to bring exceptional coffee experiences to coffee lovers everywhere. What started as a passion project has grown into a community of coffee enthusiasts dedicated to sourcing and roasting the finest beans from around the world.</p>
                </div>
                <div class="about-image">
                    <img src="assets/images/about-journey.jpg" alt="BrewHub Journey">
                </div>
            </div>

            <div class="about-section reverse">
                <div class="about-text">
                    <h2>Our Process</h2>
                    <p>Every bean we source is carefully selected through direct trade relationships with farmers. Our master roasters bring out the unique characteristics of each origin through small-batch roasting. We believe in sustainable practices and ensuring fair compensation for our farming partners.</p>
                </div>
                <div class="about-image">
                    <img src="assets/images/about-process.jpg" alt="Coffee Roasting Process">
                </div>
            </div>

            <div class="about-values">
                <h2>Our Values</h2>
                <div class="values-grid">
                    <div class="value-card">
                        <i class="fas fa-heart"></i>
                        <h3>Passion</h3>
                        <p>We're passionate about creating the perfect cup of coffee</p>
                    </div>
                    <div class="value-card">
                        <i class="fas fa-handshake"></i>
                        <h3>Community</h3>
                        <p>Building relationships with farmers and customers</p>
                    </div>
                    <div class="value-card">
                        <i class="fas fa-leaf"></i>
                        <h3>Sustainability</h3>
                        <p>Committed to environmentally responsible practices</p>
                    </div>
                    <div class="value-card">
                        <i class="fas fa-star"></i>
                        <h3>Quality</h3>
                        <p>Never compromising on the quality of our products</p>
                    </div>
                </div>
            </div>

            <div class="team-section">
                <h2>Meet Our Team</h2>
                <div class="team-grid">
                    <div class="team-member">
                        <img src="assets/images/team-sarah.jpg" alt="Sarah Chen">
                        <h3>Sarah Chen</h3>
                        <p>Founder & CEO</p>
                    </div>
                    <div class="team-member">
                        <img src="assets/images/team-mike.jpg" alt="Mike Rodriguez">
                        <h3>Mike Rodriguez</h3>
                        <p>Head Roaster</p>
                    </div>
                    <div class="team-member">
                        <img src="assets/images/team-anna.jpg" alt="Anna Kim">
                        <h3>Anna Kim</h3>
                        <p>Coffee Sourcing Director</p>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <?php include 'includes/footer.php'; ?>
</body>
</html> 