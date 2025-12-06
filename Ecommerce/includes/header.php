<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>
<header>
    <nav class="navbar">
        <div class="logo">
            <h1>BrewHub</h1>
        </div>
        <div class="nav-links">
            <a href="index.html" <?php echo basename($_SERVER['PHP_SELF']) == 'index.html' ? 'class="active"' : ''; ?>>Home</a>
            <a href="products.php" <?php echo basename($_SERVER['PHP_SELF']) == 'products.php' ? 'class="active"' : ''; ?>>Shop Coffee</a>
            <a href="categories.php" <?php echo basename($_SERVER['PHP_SELF']) == 'categories.php' ? 'class="active"' : ''; ?>>Collections</a>
            <a href="about.php" <?php echo basename($_SERVER['PHP_SELF']) == 'about.php' ? 'class="active"' : ''; ?>>Our Story</a>
            <a href="contact.php" <?php echo basename($_SERVER['PHP_SELF']) == 'contact.php' ? 'class="active"' : ''; ?>>Contact</a>
        </div>
        <div class="nav-actions">
            <a href="cart.php" class="cart-icon">
                <i class="fas fa-shopping-cart"></i>
                <span class="cart-count">0</span>
            </a>
            <div class="user-dropdown">
                <a href="#" class="user-icon" id="userDropdown">
                    <i class="fas fa-user"></i>
                </a>
                <div class="dropdown-menu">
                    <?php if(isset($_SESSION['user_id'])): ?>
                        <div class="user-menu">
                            <h3>Welcome, <?php echo htmlspecialchars($_SESSION['username']); ?></h3>
                            <ul>
                                <li><a href="profile.php"><i class="fas fa-user-circle"></i> My Profile</a></li>
                                <li><a href="orders.php"><i class="fas fa-shopping-bag"></i> My Orders</a></li>
                                <li><a href="settings.php"><i class="fas fa-cog"></i> Settings</a></li>
                                <li><a href="logout.php"><i class="fas fa-sign-out-alt"></i> Logout</a></li>
                            </ul>
                        </div>
                    <?php else: ?>
                        <div class="dropdown-tabs">
                            <div class="dropdown-tab active" data-tab="login">Login</div>
                            <div class="dropdown-tab" data-tab="signup">Sign Up</div>
                        </div>
                        <form class="dropdown-form active" id="loginForm">
                            <div class="form-group">
                                <label for="loginEmail">Email</label>
                                <input type="email" id="loginEmail" required>
                            </div>
                            <div class="form-group">
                                <label for="loginPassword">Password</label>
                                <input type="password" id="loginPassword" required>
                            </div>
                            <button type="submit" class="dropdown-submit">Login</button>
                            <a href="forgot-password.php" class="forgot-password">Forgot Password?</a>
                            <div class="form-divider">or</div>
                            <div class="social-login">
                                <a href="#" class="social-btn">
                                    <i class="fab fa-google"></i>
                                    Google
                                </a>
                                <a href="#" class="social-btn">
                                    <i class="fab fa-facebook-f"></i>
                                    Facebook
                                </a>
                            </div>
                        </form>
                        <form class="dropdown-form" id="signupForm">
                            <div class="form-group">
                                <label for="signupName">Full Name</label>
                                <input type="text" id="signupName" required>
                            </div>
                            <div class="form-group">
                                <label for="signupEmail">Email</label>
                                <input type="email" id="signupEmail" required>
                            </div>
                            <div class="form-group">
                                <label for="signupPassword">Password</label>
                                <input type="password" id="signupPassword" required>
                            </div>
                            <div class="form-group">
                                <label for="signupConfirmPassword">Confirm Password</label>
                                <input type="password" id="signupConfirmPassword" required>
                            </div>
                            <button type="submit" class="dropdown-submit">Sign Up</button>
                            <div class="form-divider">or</div>
                            <div class="social-login">
                                <a href="#" class="social-btn">
                                    <i class="fab fa-google"></i>
                                    Google
                                </a>
                                <a href="#" class="social-btn">
                                    <i class="fab fa-facebook-f"></i>
                                    Facebook
                                </a>
                            </div>
                        </form>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </nav>
</header>
<div class="overlay"></div> 