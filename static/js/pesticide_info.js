// Pesticide Information JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const searchForm = document.querySelector('form');
    const searchInput = document.getElementById('pesticide_name');
    const pesticideList = document.getElementById('pesticideList');

    // Available pesticides for autocomplete (hardcoded list)
    const pesticides = [
        'Chlorpyrifos', 'Carbendazim', 'Tebuconazole', 'Imidacloprid',
        'Lambda-cyhalothrin', 'Propiconazole', 'Azoxystrobin', 'Neem Oil',
        'Spinosad', 'Mancozeb', 'Diafenthiuron', 'Bacillus thuringiensis (Bt)',
        'Acetamiprid', 'Carbaryl', 'Chlorothalonil', 'Hexythiazox',
        'Sulfur', 'Abamectin', 'Dimethoate', 'Deltamethrin', 'Horticultural Oil'
    ];

    // Initialize autocomplete functionality
    if (searchInput && pesticideList) {
        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase().trim();

            // Clear existing options
            pesticideList.innerHTML = '';

            if (query.length > 0) {
                // Filter pesticides that match the query
                const matches = pesticides.filter(pesticide =>
                    pesticide.toLowerCase().includes(query)
                );

                // Add matching options (limit to 10 for performance)
                matches.slice(0, 10).forEach(pesticide => {
                    const option = document.createElement('option');
                    option.value = pesticide;
                    pesticideList.appendChild(option);
                });
            }
        });

        // Handle selection from dropdown
        searchInput.addEventListener('change', function() {
            const selectedValue = this.value;
            if (selectedValue && pesticides.includes(selectedValue)) {
                // Auto-submit form when valid pesticide is selected
                searchForm.submit();
            }
        });
    }

    // Form validation
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            const pesticideName = searchInput.value.trim();

            if (!pesticideName) {
                e.preventDefault();
                showAlert('Please enter a pesticide name', 'danger');
                return false;
            }

            // Show loading state
            const submitBtn = searchForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
                submitBtn.disabled = true;
            }
        });
    }

    // Shopping link click handler
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('shopping-link') || e.target.closest('.shopping-link')) {
            const link = e.target.href || e.target.closest('a')?.href;
            if (link) {
                // Links are already set to open in new tab with target="_blank"
                console.log('Opening shopping link:', link);
            }
        }
    });

    // Utility function for showing alerts (if needed)
    function showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        const container = document.querySelector('.container');
        if (container) {
            container.insertBefore(alertDiv, container.firstChild);

            // Auto-dismiss after 5 seconds
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 5000);
        }
    }

    // Add smooth scrolling for better UX
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }

        // Escape to clear search
        if (e.key === 'Escape' && searchInput) {
            searchInput.value = '';
            searchInput.blur();
        }
    });
});

// Additional utility functions
function formatPrice(price) {
    return '₹' + price.toLocaleString('en-IN');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Function to handle shopping link clicks
function handleShoppingLink(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return false;
}
