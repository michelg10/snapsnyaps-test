document.addEventListener('DOMContentLoaded', function() {
    const titleAnimationDelay = 3000; // 3 seconds delay before starting animation

    // Determine current page from URL or global variable
    let currentPage = window.snapsnyapsCurrentPage || getCurrentPageFromURL();
    let animationCompleted = false;
    
    // Initialize page state
    initializePage();

    // Start animation sequence after loading
    setTimeout(startTitleAnimation, titleAnimationDelay);
    
    // Set up content selector functionality
    setupContentSelector();
    
    function getCurrentPageFromURL() {
        const path = window.location.pathname;
        if (path === '/snaps/' || path === '/snaps') return 'snaps';
        if (path === '/yaps/' || path === '/yaps') return 'yaps';
        return 'yaps'; // Default to yaps
    }
    
    function initializePage() {
        // Set URL to current page without reloading
        if (window.location.pathname === '/') {
            window.history.replaceState({}, '', '/yaps/');
            currentPage = 'yaps';
        }
        
        // Slash element starts invisible and snaps starts at full opacity
        const slashElement = document.getElementById('slash-element');
        const snapsElement = document.querySelector('.home-header-title-element.snaps');
        if (slashElement) {
            slashElement.style.opacity = '0';
        }
        if (snapsElement) {
            snapsElement.style.opacity = '1';
        }
    }
    
    function startTitleAnimation() {
        const nElement = document.getElementById('n-element');
        const slashElement = document.getElementById('slash-element');
        const yapsElement = document.getElementById('yaps-element');
        const siteTitle = document.querySelector('.home-header-site-title');
        
        if (!nElement || !slashElement || !yapsElement || !siteTitle) {
            console.error('Title animation elements not found');
            return;
        }
        
        // Step 1: Animate "n" opacity from 1 to 0 (0.3s, ease-in)
        animateElement(nElement, 'opacity', 1, 0, 300, 'ease-in');
        
        // Step 2: Wait 0.2s, then animate "/" opacity from 0 to 1 (0.3s, ease-in)
        setTimeout(() => {
            animateElement(slashElement, 'opacity', 0, 1, 300, 'ease-in');
            
            // Step 3: Animate "yaps" to move left 6px (0.4s, ease-in-out)
            animateElement(yapsElement, 'transform', 'translateX(0px)', 'translateX(-6px)', 400, 'ease-in-out');
        }, 200);
        
        // Step 4: Wait 0.8s total, then final animations (0.5s, ease-in-out)
        setTimeout(() => {
            // Animate "/" opacity from 1 to 0.5
            animateElement(slashElement, 'opacity', 1, 0.5, 500, 'ease-in-out');
            
            // Animate inactive page label based on current page
            const snapsElement = document.querySelector('.home-header-title-element.snaps');
            const yapsElement = document.querySelector('.home-header-title-element.yaps');
            
            if (currentPage === 'yaps' && snapsElement) {
                animateElement(snapsElement, 'opacity', 1, 0.5, 500, 'ease-in-out');
            } else if (currentPage === 'snaps' && yapsElement) {
                animateElement(yapsElement, 'opacity', 1, 0.5, 500, 'ease-in-out');
            }
            
            animationCompleted = true;
        }, 1000); // 200ms + 800ms = 1000ms total wait
    }
    
    function animateElement(element, property, startValue, endValue, duration, easing) {
        const startTime = performance.now();
        
        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            let easedProgress;
            switch (easing) {
                case 'ease-in':
                    easedProgress = progress * progress;
                    break;
                case 'ease-in-out':
                    easedProgress = progress < 0.5 
                        ? 2 * progress * progress 
                        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                    break;
                default:
                    easedProgress = progress;
            }
            
            if (property === 'opacity') {
                const currentValue = startValue + (endValue - startValue) * easedProgress;
                element.style.opacity = currentValue;
            } else if (property === 'transform') {
                if (typeof startValue === 'string' && typeof endValue === 'string') {
                    // For transform animations, we need to interpolate the translateX value
                    const startX = parseFloat(startValue.match(/-?\d+/)?.[0] || '0');
                    const endX = parseFloat(endValue.match(/-?\d+/)?.[0] || '0');
                    const currentX = startX + (endX - startX) * easedProgress;
                    element.style.transform = `translateX(${currentX}px)`;
                }
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    function setupContentSelector() {
        const tabs = document.querySelectorAll('.tab');
        const blogPosts = document.querySelectorAll('.blog-post-item');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from all tabs
                tabs.forEach(t => t.classList.remove('active'));
                
                // Add active class to clicked tab
                tab.classList.add('active');
                
                // Get selected category
                const category = tab.dataset.category;
                
                // Filter blog posts
                filterBlogPosts(category, blogPosts);
            });
        });
    }
    
    function filterBlogPosts(category, posts) {
        posts.forEach(post => {
            const postCategory = post.dataset.category;
            
            if (category === 'all' || postCategory === category) {
                post.style.display = 'flex';
            } else {
                post.style.display = 'none';
            }
        });
    }
    
    // Navigation functionality - exported for external use
    function navigateToPage(page) {
        if (page === currentPage) return;
        
        currentPage = page;
        const url = page === 'yaps' ? '/yaps/' : '/snaps/';
        window.history.pushState({}, '', url);
        
        // Update page state visuals if animation is completed
        if (animationCompleted) {
            updatePageState(page);
        }
    }
    
    function updatePageState(page) {
        const snapsElement = document.querySelector('.home-header-title-element.snaps');
        const yapsElement = document.querySelector('.home-header-title-element.yaps');
        
        if (!snapsElement || !yapsElement) return;
        
        if (page === 'yaps') {
            animateElement(snapsElement, 'opacity', snapsElement.style.opacity || 0.5, 0.5, 500, 'ease-in-out');
            animateElement(yapsElement, 'opacity', yapsElement.style.opacity || 1, 1, 500, 'ease-in-out');
        } else {
            animateElement(snapsElement, 'opacity', snapsElement.style.opacity || 0.5, 1, 500, 'ease-in-out');
            animateElement(yapsElement, 'opacity', yapsElement.style.opacity || 1, 0.5, 500, 'ease-in-out');
        }
    }
    
    // Handle browser back/forward navigation
    window.addEventListener('popstate', function(event) {
        const path = window.location.pathname;
        const page = (path === '/snaps/' || path === '/snaps') ? 'snaps' : 'yaps';
        currentPage = page;
        updatePageState(page);
    });
});