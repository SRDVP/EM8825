// Admin Login JavaScript
let loginAttempts = 0;
let lockoutTime = 0;
const maxAttempts = 3;
const lockoutDuration = 300000; // 5 minutes in milliseconds

// Admin credentials (in production, this should be handled server-side)
const adminCredentials = {
    'admin': 'em88admin2025',
    'manager': 'em88manager',
    'superadmin': 'em88super123'
};

// Initialize login page
document.addEventListener('DOMContentLoaded', function() {
    checkExistingSession();
    setupLoginForm();
    loadLoginAttempts();
    checkLockoutStatus();
});

// Check if user is already logged in
function checkExistingSession() {
    const adminSession = localStorage.getItem('adminSession');
    const rememberMe = localStorage.getItem('adminRememberMe');
    
    if (adminSession) {
        const sessionData = JSON.parse(adminSession);
        const now = new Date().getTime();
        
        // Check if session is still valid (24 hours for regular, 30 days for remember me)
        const sessionDuration = rememberMe === 'true' ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
        
        if (now - sessionData.loginTime < sessionDuration) {
            // Valid session exists, redirect to admin panel
            window.location.href = 'admin.html';
            return;
        } else {
            // Session expired, clear it
            clearSession();
        }
    }
}

// Setup login form event listeners
function setupLoginForm() {
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Add enter key support for password field
    const passwordField = document.getElementById('password');
    if (passwordField) {
        passwordField.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleLogin(e);
            }
        });
    }
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    // Check if user is locked out
    if (isLockedOut()) {
        showLockoutWarning();
        return;
    }
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate input
    if (!username || !password) {
        showNotification('Please enter both username and password.', 'error');
        return;
    }
    
    // Show loading state
    const loginBtn = document.querySelector('.login-btn');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
    loginBtn.disabled = true;
    
    // Authenticate with server
    try {
        const isAuthenticated = await authenticateUser(username, password);
        
        if (isAuthenticated) {
            // Successful login
            loginAttempts = 0;
            saveLoginAttempts();
            
            // Create session
            const sessionData = {
                username: username,
                loginTime: new Date().getTime(),
                userAgent: navigator.userAgent
            };
            
            localStorage.setItem('adminSession', JSON.stringify(sessionData));
            
            if (rememberMe) {
                localStorage.setItem('adminRememberMe', 'true');
            }
            
            // Log successful login
            logLoginAttempt(username, true);
            
            showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect to admin panel
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1500);
            
        } else {
            // Failed login
            loginAttempts++;
            saveLoginAttempts();
            
            // Log failed login
            logLoginAttempt(username, false);
            
            if (loginAttempts >= maxAttempts) {
                // Lock out user
                lockoutTime = new Date().getTime() + lockoutDuration;
                localStorage.setItem('adminLockout', lockoutTime.toString());
                showLockoutWarning();
            } else {
                const remainingAttempts = maxAttempts - loginAttempts;
                showNotification(
                    `Invalid credentials. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining.`, 
                    'error'
                );
            }
            
            // Reset form
            document.getElementById('password').value = '';
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
        
        // Reset button state
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
}

// Authenticate user credentials (client-side only)
function authenticateUser(username, password) {
    // Use client-side authentication (no server required)
    const result = window.clientAuth.authenticate(username, password);
    
    if (result.success) {
        // Store user info for admin panel
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        return true;
    } else {
        console.error('Authentication failed:', result.message);
        return false;
    }
}

// Check if user is currently locked out
function isLockedOut() {
    const savedLockout = localStorage.getItem('adminLockout');
    if (savedLockout) {
        const lockoutEndTime = parseInt(savedLockout);
        const now = new Date().getTime();
        
        if (now < lockoutEndTime) {
            lockoutTime = lockoutEndTime;
            return true;
        } else {
            // Lockout expired, clear it
            localStorage.removeItem('adminLockout');
            loginAttempts = 0;
            saveLoginAttempts();
        }
    }
    return false;
}

// Show lockout warning
function showLockoutWarning() {
    const warning = document.getElementById('loginAttemptsWarning');
    const timer = document.getElementById('lockoutTimer');
    
    warning.classList.remove('hidden');
    
    // Update countdown timer
    const updateTimer = () => {
        const now = new Date().getTime();
        const remaining = Math.ceil((lockoutTime - now) / 1000);
        
        if (remaining > 0) {
            timer.textContent = remaining;
            setTimeout(updateTimer, 1000);
        } else {
            warning.classList.add('hidden');
            loginAttempts = 0;
            saveLoginAttempts();
            localStorage.removeItem('adminLockout');
        }
    };
    
    updateTimer();
}

// Load login attempts from localStorage
function loadLoginAttempts() {
    const saved = localStorage.getItem('adminLoginAttempts');
    if (saved) {
        loginAttempts = parseInt(saved);
    }
}

// Save login attempts to localStorage
function saveLoginAttempts() {
    localStorage.setItem('adminLoginAttempts', loginAttempts.toString());
}

// Check lockout status on page load
function checkLockoutStatus() {
    if (isLockedOut()) {
        showLockoutWarning();
    }
}

// Log login attempts (for security monitoring)
function logLoginAttempt(username, success) {
    const logs = JSON.parse(localStorage.getItem('adminLoginLogs') || '[]');
    
    const logEntry = {
        timestamp: new Date().toISOString(),
        username: username,
        success: success,
        ip: 'localhost', // In production, get real IP
        userAgent: navigator.userAgent
    };
    
    logs.push(logEntry);
    
    // Keep only last 50 log entries
    if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
    }
    
    localStorage.setItem('adminLoginLogs', JSON.stringify(logs));
}

// Clear session data
function clearSession() {
    localStorage.removeItem('adminSession');
    localStorage.removeItem('adminRememberMe');
}

// Toggle password visibility
function togglePassword() {
    const passwordField = document.getElementById('password');
    const toggleIcon = document.getElementById('passwordToggleIcon');
    
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordField.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Show notification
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
        z-index: 10000;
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

// Prevent common security issues
document.addEventListener('contextmenu', function(e) {
    // Disable right-click context menu on login page
    e.preventDefault();
});

document.addEventListener('keydown', function(e) {
    // Disable F12, Ctrl+Shift+I, Ctrl+U
    if (e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.key === 'u')) {
        e.preventDefault();
    }
});

// Add CSS animations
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
`;
document.head.appendChild(style);
