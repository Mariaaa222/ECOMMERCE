document.addEventListener('DOMContentLoaded', function() {
    // Set active nav link based on current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // Handle mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    const overlay = document.getElementById('overlay');

    menuToggle.addEventListener('click', function() {
        menuToggle.classList.toggle('active');
        navLinksContainer.classList.toggle('active');
        overlay.style.display = navLinksContainer.classList.contains('active') ? 'block' : 'none';
    });

    // Close menu when clicking outside
    overlay.addEventListener('click', function() {
        menuToggle.classList.remove('active');
        navLinksContainer.classList.remove('active');
        overlay.style.display = 'none';
        document.body.style.overflow = 'auto';

    });

    // Close menu when clicking a nav link
    navLinksContainer.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') {
            menuToggle.classList.remove('active');
            navLinksContainer.classList.remove('active');
            overlay.style.display = 'none';
            document.body.style.overflow = 'auto';
            
        }
    });

    // Close menu on window resize (if wider than mobile breakpoint)
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            menuToggle.classList.remove('active');
            navLinksContainer.classList.remove('active');
            overlay.style.display = 'none';
        }
    });
}); 