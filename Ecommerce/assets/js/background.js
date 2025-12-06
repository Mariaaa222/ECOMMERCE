document.addEventListener('DOMContentLoaded', function() {
    // Get the current page name from URL
    const pageName = window.location.pathname.split('/').pop().split('.')[0] || 'index';
    const backgroundClass = `${pageName}-background`;





    // Create and append the background element
    const background = document.createElement('div');
    background.className = `page-background ${backgroundClass}`;
    document.body.insertBefore(background, document.body.firstChild);



    // Add main-content class to the main element
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.classList.add('main-content');
    }


    // Handle page transitions
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href && link.href.startsWith(window.location.origin)) {
            e.preventDefault();
            
            // Fade out current background
            background.classList.remove('fade-in');
            

            // Navigate to new page after transition
            setTimeout(() => {
                window.location.href = link.href;
            }, 500);
        }
    });
}); 
