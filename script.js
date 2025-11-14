// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the page
    initializeAds();
    initializeNavigation();
    initializeNewsletterForm();
    initializeCorrectScoreModal();
    
    // Show welcome popup after 2 seconds
    setTimeout(showWelcomePopup, 2000);
});

// Ad Management Functions
function initializeAds() {
    // Show ads with staggered timing
    setTimeout(() => showAd('topAdBanner'), 500);
    setTimeout(() => showAd('leftAd'), 1000);
    setTimeout(() => showAd('rightAd1'), 1500);
    setTimeout(() => showAd('rightAd2'), 2000);
    
    // Auto-hide ads after 30 seconds if not closed
    setTimeout(() => autoHideAds(), 30000);
}

function showAd(adId) {
    const ad = document.getElementById(adId);
    if (ad) {
        ad.style.display = 'block';
        ad.style.animation = 'slideIn 0.5s ease-out';
    }
}

function closeAd(adId) {
    const ad = document.getElementById(adId);
    if (ad) {
        ad.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            ad.style.display = 'none';
        }, 300);
    }
}

function autoHideAds() {
    const ads = ['topAdBanner', 'leftAd', 'rightAd1', 'rightAd2'];
    ads.forEach(adId => {
        const ad = document.getElementById(adId);
        if (ad && ad.style.display !== 'none') {
            ad.style.opacity = '0.7';
            ad.style.transform = 'scale(0.95)';
        }
    });
}

// Popup Modal Functions
function showWelcomePopup() {
    const popup = document.getElementById('popupModal');
    if (popup) {
        popup.classList.add('show');
        
        // Auto-close popup after 10 seconds
        setTimeout(() => {
            if (popup.classList.contains('show')) {
                closePopup();
            }
        }, 10000);
    }
}

function closePopup() {
    const popup = document.getElementById('popupModal');
    if (popup) {
        popup.classList.remove('show');
    }
}

// Close popup when clicking outside
document.addEventListener('click', function(e) {
    const popup = document.getElementById('popupModal');
    if (e.target === popup) {
        closePopup();
    }
});

// Navigation Functions
function initializeNavigation() {
    // Mobile menu toggle
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            mobileToggle.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for anchor links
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
    
    // Active navigation highlighting
    window.addEventListener('scroll', updateActiveNavigation);
}

function updateActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
}

// Newsletter Form
function initializeNewsletterForm() {
    const form = document.querySelector('.newsletter-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            if (validateEmail(email)) {
                showNotification('Thank you for subscribing to EM88 Sports News!', 'success');
                this.reset();
            } else {
                showNotification('Please enter a valid email address.', 'error');
            }
        });
    }
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    `;
    
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Lazy Loading for Images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Search Functionality
function initializeSearch() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const articles = document.querySelectorAll('.news-card, .article-card');
    
    articles.forEach(article => {
        const title = article.querySelector('h4').textContent.toLowerCase();
        const content = article.querySelector('p').textContent.toLowerCase();
        
        if (title.includes(query) || content.includes(query)) {
            article.style.display = 'block';
        } else {
            article.style.display = query ? 'none' : 'block';
        }
    });
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Social Media Sharing
function shareArticle(title, url) {
    if (navigator.share) {
        navigator.share({
            title: title,
            url: url
        });
    } else {
        // Fallback to copying URL to clipboard
        navigator.clipboard.writeText(url).then(() => {
            showNotification('Article URL copied to clipboard!', 'success');
        });
    }
}

// Theme Toggle (Optional)
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
}

// Performance Monitoring
function trackPagePerformance() {
    window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
    });
}

// Initialize performance tracking
trackPagePerformance();

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-100%);
        }
    }
    
    .nav-menu.active {
        display: flex !important;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: rgba(102, 126, 234, 0.95);
        backdrop-filter: blur(10px);
        flex-direction: column;
        padding: 1rem;
        border-radius: 0 0 12px 12px;
    }
    
    .mobile-menu-toggle.active span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
    }
    
    .mobile-menu-toggle.active span:nth-child(2) {
        opacity: 0;
    }
    
    .mobile-menu-toggle.active span:nth-child(3) {
        transform: rotate(-45deg) translate(7px, -6px);
    }
    
    .dark-theme {
        background-color: #1a1a1a;
        color: #ffffff;
    }
    
    .dark-theme .news-card,
    .dark-theme .article-card,
    .dark-theme .category-card {
        background: #2d2d2d;
        color: #ffffff;
    }
    
    .dark-theme .header {
        background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
    }
`;
document.head.appendChild(style);

// Error Handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // You could send this to an error tracking service
});

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Correct Score Modal Functions
let selectedMatchData = null;

const matchesData = {
    1: {
        teamA: 'LUCKY FC',
        teamB: 'SYBELLE FC',
        teamALogo: '/assets/logo club/LUCKY_FC.png',
        teamBLogo: '/assets/logo club/Sybell_FC.jpg',
        date: 'Sat, Nov 22',
        time: '18:00',
        pool: '1,950'
    },
    2: {
        teamA: 'PHNOM PENH FC',
        teamB: 'ANGKOR WARRIORS',
        teamALogo: '/assets/logo club/PHNOM_PENH_FC.png',
        teamBLogo: '/assets/logo club/ANGKOR_WARRIORS.png',
        date: 'Sat, Nov 22',
        time: '18:00',
        pool: '998'
    },
    3: {
        teamA: 'MEKONG UNITED',
        teamB: 'KAMPOT TIGERS',
        teamALogo: '/assets/logo club/MEKONG_UNITED.png',
        teamBLogo: '/assets/logo club/KAMPOT_TIGERS.png',
        date: 'Sun, Nov 23',
        time: '19:30',
        pool: '1,245'
    }
};

function initializeCorrectScoreModal() {
    const scoreForm = document.getElementById('scoreForm');
    if (scoreForm) {
        scoreForm.addEventListener('submit', handleScoreSubmission);
        
        // Add real-time validation for name and phone fields
        const nameField = document.getElementById('fullName');
        const phoneField = document.getElementById('phoneNumber');
        
        if (nameField) {
            nameField.addEventListener('blur', checkForDuplicateRealTime);
            nameField.addEventListener('input', clearValidationMessage);
        }
        
        if (phoneField) {
            phoneField.addEventListener('blur', checkForDuplicateRealTime);
            phoneField.addEventListener('input', clearValidationMessage);
        }
    }
}

function checkForDuplicateRealTime() {
    const nameField = document.getElementById('fullName');
    const phoneField = document.getElementById('phoneNumber');
    
    if (!nameField || !phoneField) return;
    
    const fullName = nameField.value.trim();
    const phoneNumber = phoneField.value.trim();
    
    // Only check if both fields have values
    if (fullName && phoneNumber) {
        if (isDuplicateEntry(fullName, phoneNumber)) {
            showFieldValidationMessage('A prediction with this name and phone number already exists.', 'error');
        } else {
            clearValidationMessage();
        }
    }
}

function showFieldValidationMessage(message, type) {
    // Remove existing validation message
    const existingMessage = document.querySelector('.field-validation-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new validation message
    const validationMessage = document.createElement('div');
    validationMessage.className = `field-validation-message ${type}`;
    validationMessage.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    
    // Insert after the phone number field
    const phoneField = document.getElementById('phoneNumber');
    if (phoneField && phoneField.parentNode) {
        phoneField.parentNode.insertBefore(validationMessage, phoneField.nextSibling);
    }
}

function clearValidationMessage() {
    const existingMessage = document.querySelector('.field-validation-message');
    if (existingMessage) {
        existingMessage.remove();
    }
}

function openCorrectScoreModal() {
    const modal = document.getElementById('correctScoreModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Reset to match selection step
        showMatchSelection();
    }
}

function closeCorrectScoreModal() {
    const modal = document.getElementById('correctScoreModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset form and selection
        resetModal();
    }
}

function selectMatch(matchId) {
    selectedMatchData = matchesData[matchId];
    if (selectedMatchData) {
        showPredictionForm();
        updateSelectedMatchDisplay();
    }
}

function showMatchSelection() {
    const matchSelection = document.getElementById('matchSelection');
    const predictionForm = document.getElementById('predictionForm');
    
    if (matchSelection && predictionForm) {
        matchSelection.classList.add('active');
        predictionForm.classList.remove('active');
    }
}

function showPredictionForm() {
    const matchSelection = document.getElementById('matchSelection');
    const predictionForm = document.getElementById('predictionForm');
    
    if (matchSelection && predictionForm) {
        matchSelection.classList.remove('active');
        predictionForm.classList.add('active');
    }
}

function updateSelectedMatchDisplay() {
    const display = document.getElementById('selectedMatchDisplay');
    const teamALabel = document.getElementById('teamALabel');
    const teamBLabel = document.getElementById('teamBLabel');
    
    if (display && selectedMatchData) {
        display.innerHTML = `
            <div class="selected-team">
                <img src="${selectedMatchData.teamALogo}" alt="${selectedMatchData.teamA}" 
                     onerror="this.src='https://via.placeholder.com/40x40/28a745/FFFFFF?text=${selectedMatchData.teamA.charAt(0)}'">
                <span>${selectedMatchData.teamA}</span>
            </div>
            <div class="vs-text">VS</div>
            <div class="selected-team">
                <img src="${selectedMatchData.teamBLogo}" alt="${selectedMatchData.teamB}"
                     onerror="this.src='https://via.placeholder.com/40x40/dc3545/FFFFFF?text=${selectedMatchData.teamB.charAt(0)}'">
                <span>${selectedMatchData.teamB}</span>
            </div>
            <div class="match-details">
                <div>${selectedMatchData.date} at ${selectedMatchData.time}</div>
                <div>Pool: ${selectedMatchData.pool}</div>
            </div>
        `;
    }
    
    if (teamALabel && teamBLabel && selectedMatchData) {
        teamALabel.textContent = selectedMatchData.teamA;
        teamBLabel.textContent = selectedMatchData.teamB;
    }
}

function goBackToMatches() {
    showMatchSelection();
    selectedMatchData = null;
}

async function handleScoreSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const fullName = formData.get('fullName').trim();
    const phoneNumber = formData.get('phoneNumber').trim();
    const teamAScore = formData.get('teamAScore');
    const teamBScore = formData.get('teamBScore');
    
    // Validate form data
    if (!fullName || !phoneNumber || !teamAScore || !teamBScore) {
        showNotification('Please fill in all required fields.', 'error');
        return;
    }
    
    if (!validatePhoneNumber(phoneNumber)) {
        showNotification('Please enter a valid phone number.', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
    submitBtn.disabled = true;
    
    try {
        // Check for duplicates before saving (async)
        const isDuplicate = await isDuplicateEntry(fullName, phoneNumber);
        if (isDuplicate) {
            const duplicateInfo = getDuplicateInfo(fullName, phoneNumber);
            showDuplicateWarning(duplicateInfo);
            return;
        }
        
        // Update loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    } catch (error) {
        console.error('Error checking duplicates:', error);
        showNotification('Error checking for duplicates. Please try again.', 'error');
        return;
    } finally {
        // Reset button if there was an error
        if (submitBtn.disabled) {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    // Create prediction object
    const prediction = {
        match: selectedMatchData,
        user: {
            name: fullName,
            phone: phoneNumber
        },
        prediction: {
            teamAScore: parseInt(teamAScore),
            teamBScore: parseInt(teamBScore)
        },
        timestamp: new Date().toISOString()
    };
    
    try {
        // Save prediction
        const success = await savePrediction(prediction);
        
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        if (success) {
            // Show success message
            showNotification(
                `Prediction submitted successfully! ${selectedMatchData.teamA} ${teamAScore} - ${teamBScore} ${selectedMatchData.teamB}`, 
                'success'
            );
        } else {
            // Show warning for offline mode
            showNotification(
                `Prediction saved locally! ${selectedMatchData.teamA} ${teamAScore} - ${teamBScore} ${selectedMatchData.teamB}`, 
                'warning'
            );
        }
        
        // Close modal and reset
        closeCorrectScoreModal();
        
    } catch (error) {
        console.error('Error saving prediction:', error);
        
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        showNotification('Error saving prediction. Please try again.', 'error');
    }
}

function validatePhoneNumber(phone) {
    // Basic phone validation for Cambodia numbers
    const phoneRegex = /^(\+855|0)[1-9]\d{7,8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

async function isDuplicateEntry(fullName, phoneNumber) {
    try {
        // First try Google Sheets duplicate check
        if (window.googleSheetsIntegration) {
            const result = await window.googleSheetsIntegration.checkDuplicate(fullName, phoneNumber);
            if (result.isDuplicate) {
                return true;
            }
        }
        
        // Fallback to client-side check
        return window.clientDataManager.isDuplicateEntry(fullName, phoneNumber);
    } catch (error) {
        console.error('Error checking duplicates:', error);
        // Fallback to client-side check
        return window.clientDataManager.isDuplicateEntry(fullName, phoneNumber);
    }
}

function getDuplicateInfo(fullName, phoneNumber) {
    // Use client-side data manager (no server required)
    return window.clientDataManager.getDuplicateInfo(fullName, phoneNumber);
}

async function savePrediction(prediction) {
    try {
        // Try Google Sheets first (for collecting all user data)
        if (window.googleSheetsIntegration) {
            const sheetsResult = await window.googleSheetsIntegration.submitToGoogleSheets(prediction);
            
            if (sheetsResult.success) {
                console.log('Prediction saved to Google Sheets:', sheetsResult);
                
                // Also save locally as backup
                window.clientDataManager.savePrediction(prediction);
                return true;
            }
        }
        
        // Fallback to client-side only if Google Sheets fails
        const result = window.clientDataManager.savePrediction(prediction);
        
        if (result.success) {
            console.log('Prediction saved locally:', result.data);
            return true;
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error saving prediction:', error);
        showNotification('Error saving prediction: ' + error.message, 'error');
        return false;
    }
}

function saveToJSONFile(predictions) {
    // In a real application, this would be an API call to save to server
    // For demonstration, we'll create a downloadable JSON file
    try {
        const dataStr = JSON.stringify(predictions, null, 2);
        
        // Create a blob and save it (this simulates server-side saving)
        const blob = new Blob([dataStr], { type: 'application/json' });
        
        // In a real server environment, you would send this data to your backend
        // fetch('/api/predictions', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: dataStr
        // });
        
        console.log('Data would be saved to server:', predictions.length, 'predictions');
    } catch (error) {
        console.error('Error saving to JSON file:', error);
    }
}

function showDuplicateWarning(duplicateInfo) {
    const modal = document.createElement('div');
    modal.className = 'duplicate-warning-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-exclamation-triangle"></i> Duplicate Entry Detected</h3>
                <button class="modal-close" onclick="this.closest('.duplicate-warning-modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="duplicate-info">
                    <p><strong>A prediction already exists with this information:</strong></p>
                    <div class="duplicate-details">
                        <div class="detail-row">
                            <span class="label">Name:</span>
                            <span class="value">${duplicateInfo.name}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Phone:</span>
                            <span class="value">${duplicateInfo.phone}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Match:</span>
                            <span class="value">${duplicateInfo.match}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Prediction:</span>
                            <span class="value prediction-score">${duplicateInfo.prediction}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Submitted:</span>
                            <span class="value">${duplicateInfo.date}</span>
                        </div>
                    </div>
                    <div class="warning-message">
                        <i class="fas fa-info-circle"></i>
                        <span>Each person can only submit one prediction. Please use different contact information if this is a different person.</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-close" onclick="this.closest('.duplicate-warning-modal').remove()">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function resetModal() {
    selectedMatchData = null;
    
    // Reset form
    const form = document.getElementById('scoreForm');
    if (form) {
        form.reset();
    }
    
    // Reset to match selection
    showMatchSelection();
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('correctScoreModal');
    const modalContent = document.querySelector('.modal-content');
    
    if (e.target === modal) {
        closeCorrectScoreModal();
    }
});

// Keyboard navigation for modal
document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('correctScoreModal');
    
    if (modal && modal.style.display === 'block') {
        if (e.key === 'Escape') {
            closeCorrectScoreModal();
        }
    }
});
