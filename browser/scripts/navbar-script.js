// ===== SHARED NAVBAR FUNCTIONALITY =====
// This file contains all navbar and mobile menu functionality
// that is shared across all pages of the site

// Initialize navbar functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavbar();
});

// Main navbar initialization function
function initializeNavbar() {
    initializeMobileMenu();
    initializeDropdowns();
    handleWindowResize();
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    console.log('Initializing mobile menu:', {
        mobileMenuBtn: !!mobileMenuBtn,
        mobileMenuOverlay: !!mobileMenuOverlay
    });
    
    // Toggle mobile menu
    if (mobileMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.addEventListener('click', function(e) {
            console.log('Mobile menu button clicked');
            e.preventDefault();
            
            mobileMenuBtn.classList.toggle('active');
            mobileMenuOverlay.classList.toggle('active');
            
            // Prevent body scrolling when menu is open
            if (mobileMenuOverlay.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
                console.log('Mobile menu opened');
            } else {
                document.body.style.overflow = '';
                console.log('Mobile menu closed');
            }
        });
        
        // Close menu when clicking on overlay
        mobileMenuOverlay.addEventListener('click', function(e) {
            if (e.target === mobileMenuOverlay) {
                closeMobileMenu();
                console.log('Mobile menu closed via overlay click');
            }
        });
        
        // Close menu when clicking on menu links
        const menuLinks = mobileMenuOverlay.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                closeMobileMenu();
                console.log('Mobile menu closed via link click');
            });
        });
        
        // Handle dropdown navigation clicks (for about page)
        const dropdownLinks = mobileMenuOverlay.querySelectorAll('.dropdown-content a');
        //console.log(`Found ${dropdownLinks.length} dropdown links`);
        
        dropdownLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                // For about page dropdown navigation
                if (window.location.pathname.includes('about') && typeof showSectionFromDropdown === 'function') {
                    e.preventDefault(); // Prevent page navigation
                    
                    const url = new window.URL(this.getAttribute('href'), window.location.origin);
                    const section = url.searchParams.get('section');
                    
                    console.log(`Dropdown link clicked for section: ${section}`);
                    
                    if (section) {
                        window.showSectionFromDropdown(section);
                        // Update URL without page reload
                        window.history.pushState({}, '', this.href);
                        console.log(`Navigating to section: ${section}`);
                    }
                }
                
                closeMobileMenu();
            });
        });
    } else {
        console.log('Mobile menu elements not found!');
        if (!mobileMenuBtn) console.log('mobile-menu-btn not found');
        if (!mobileMenuOverlay) console.log('mobile-menu-overlay not found');
    }
}

// Function to close mobile menu
function closeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    
    if (mobileMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.classList.remove('active');
        mobileMenuOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Initialize dropdown functionality for desktop navigation
function initializeDropdowns() {
    // Handle dropdown hover behavior on desktop
    const dropdownItems = document.querySelectorAll('.navbar .dropdown');
    
    dropdownItems.forEach(dropdown => {
        const dropdownContent = dropdown.querySelector('.dropdown-content');
        
        if (dropdownContent) {
            // Show dropdown on hover
            dropdown.addEventListener('mouseenter', function() {
                if (window.innerWidth > 768) {
                    dropdownContent.style.display = 'block';
                }
            });
            
            // Hide dropdown when mouse leaves
            dropdown.addEventListener('mouseleave', function() {
                if (window.innerWidth > 768) {
                    dropdownContent.style.display = 'none';
                }
            });
            
            // Handle dropdown clicks for about page navigation
            const dropdownLinks = dropdownContent.querySelectorAll('a');
            dropdownLinks.forEach(link => {
                link.addEventListener('click', function(e) {
                    // For about page dropdown navigation
                    if (window.location.pathname.includes('about') && typeof showSectionFromDropdown === 'function') {
                        e.preventDefault(); // Prevent page navigation
                        
                        const url = new window.URL(this.href);
                        const section = url.searchParams.get('section');
                        
                        if (section) {
                            window.showSectionFromDropdown(section);
                            // Update URL without page reload
                            window.history.pushState({}, '', this.href);
                            console.log(`Desktop dropdown navigation to section: ${section}`);
                        }
                    }
                });
            });
        }
    });
}

// Handle window resize events
function handleWindowResize() {
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            // Reset mobile menu state on larger screens
            closeMobileMenu();
        }
    });
}

// Utility function to check if current page is a specific page
function isCurrentPage(pageName) {
    const currentPath = window.location.pathname;
    return currentPath.includes(pageName) || (pageName === 'main' && (currentPath === '/' || currentPath === '/api/' || currentPath === ''));
}

// Define a stub for showSectionFromDropdown if not already defined
if (typeof window !== 'undefined' && typeof window.showSectionFromDropdown !== 'function') {
    window.showSectionFromDropdown = function(section) {
        console.warn('showSectionFromDropdown is not implemented. Section:', section);
    };
}

// Export functions for use in other scripts if needed
if (typeof window !== 'undefined') {
    window.NavbarUtils = {
        initializeNavbar,
        initializeMobileMenu,
        closeMobileMenu,
        initializeDropdowns,
        isCurrentPage
    };
}
