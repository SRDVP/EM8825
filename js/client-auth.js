// Client-Side Authentication System for GitHub Pages
// This replaces server-side authentication for static hosting

class ClientAuth {
    constructor() {
        this.users = {
            'admin': 'em88admin2025',
            'manager': 'em88manager',
            'superadmin': 'em88super123'
        };
        this.sessionKey = 'em88_session';
        this.attemptsKey = 'em88_attempts';
        this.lockoutKey = 'em88_lockout';
        this.maxAttempts = 3;
        this.lockoutDuration = 5 * 60 * 1000; // 5 minutes
    }

    // Simple hash function for password verification
    simpleHash(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString();
    }

    // Check if user is currently locked out
    isLockedOut() {
        const lockoutData = localStorage.getItem(this.lockoutKey);
        if (!lockoutData) return false;

        const lockoutInfo = JSON.parse(lockoutData);
        const now = new Date().getTime();
        
        if (now < lockoutInfo.until) {
            return {
                locked: true,
                remainingTime: Math.ceil((lockoutInfo.until - now) / 1000)
            };
        } else {
            // Lockout expired, clear it
            localStorage.removeItem(this.lockoutKey);
            localStorage.removeItem(this.attemptsKey);
            return { locked: false };
        }
    }

    // Get current login attempts
    getAttempts() {
        const attempts = localStorage.getItem(this.attemptsKey);
        return attempts ? parseInt(attempts) : 0;
    }

    // Increment login attempts
    incrementAttempts() {
        const attempts = this.getAttempts() + 1;
        localStorage.setItem(this.attemptsKey, attempts.toString());
        
        if (attempts >= this.maxAttempts) {
            const lockoutUntil = new Date().getTime() + this.lockoutDuration;
            localStorage.setItem(this.lockoutKey, JSON.stringify({
                until: lockoutUntil,
                attempts: attempts
            }));
        }
        
        return attempts;
    }

    // Clear login attempts
    clearAttempts() {
        localStorage.removeItem(this.attemptsKey);
        localStorage.removeItem(this.lockoutKey);
    }

    // Authenticate user
    authenticate(username, password) {
        // Check lockout first
        const lockoutStatus = this.isLockedOut();
        if (lockoutStatus.locked) {
            return {
                success: false,
                message: `Account locked. Try again in ${lockoutStatus.remainingTime} seconds.`,
                locked: true,
                remainingTime: lockoutStatus.remainingTime
            };
        }

        // Check credentials
        if (this.users[username] && this.users[username] === password) {
            // Successful login
            this.clearAttempts();
            
            const sessionData = {
                username: username,
                role: username === 'superadmin' ? 'superadmin' : 'admin',
                loginTime: new Date().getTime(),
                expiresAt: new Date().getTime() + (24 * 60 * 60 * 1000) // 24 hours
            };
            
            localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
            
            return {
                success: true,
                message: 'Login successful',
                user: {
                    username: sessionData.username,
                    role: sessionData.role
                }
            };
        } else {
            // Failed login
            const attempts = this.incrementAttempts();
            const remaining = this.maxAttempts - attempts;
            
            if (remaining > 0) {
                return {
                    success: false,
                    message: `Invalid credentials. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`,
                    attemptsRemaining: remaining
                };
            } else {
                return {
                    success: false,
                    message: `Too many failed attempts. Account locked for 5 minutes.`,
                    locked: true
                };
            }
        }
    }

    // Check if user is currently authenticated
    isAuthenticated() {
        const sessionData = localStorage.getItem(this.sessionKey);
        if (!sessionData) return false;

        try {
            const session = JSON.parse(sessionData);
            const now = new Date().getTime();
            
            if (now > session.expiresAt) {
                // Session expired
                this.logout();
                return false;
            }
            
            return {
                authenticated: true,
                user: {
                    username: session.username,
                    role: session.role,
                    loginTime: session.loginTime
                }
            };
        } catch (error) {
            // Invalid session data
            this.logout();
            return false;
        }
    }

    // Get current user info
    getCurrentUser() {
        const auth = this.isAuthenticated();
        return auth ? auth.user : null;
    }

    // Check if user has admin role
    isAdmin() {
        const user = this.getCurrentUser();
        return user && (user.role === 'admin' || user.role === 'superadmin');
    }

    // Check if user has superadmin role
    isSuperAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'superadmin';
    }

    // Logout user
    logout() {
        localStorage.removeItem(this.sessionKey);
        return { success: true, message: 'Logged out successfully' };
    }

    // Change password (for demo purposes)
    changePassword(username, oldPassword, newPassword) {
        if (!this.isAuthenticated()) {
            return { success: false, message: 'Not authenticated' };
        }

        const currentUser = this.getCurrentUser();
        if (currentUser.username !== username) {
            return { success: false, message: 'Unauthorized' };
        }

        if (this.users[username] !== oldPassword) {
            return { success: false, message: 'Current password is incorrect' };
        }

        // In a real app, this would be stored securely
        // For demo purposes, we'll just update the in-memory object
        this.users[username] = newPassword;
        
        return { success: true, message: 'Password changed successfully' };
    }

    // Get login logs (demo data)
    getLoginLogs() {
        const logs = localStorage.getItem('em88_login_logs') || '[]';
        return JSON.parse(logs);
    }

    // Add login log entry
    addLoginLog(username, success, ip = 'localhost') {
        const logs = this.getLoginLogs();
        const logEntry = {
            timestamp: new Date().toISOString(),
            username: username,
            success: success,
            ip: ip,
            userAgent: navigator.userAgent
        };
        
        logs.push(logEntry);
        
        // Keep only last 50 entries
        if (logs.length > 50) {
            logs.splice(0, logs.length - 50);
        }
        
        localStorage.setItem('em88_login_logs', JSON.stringify(logs));
    }
}

// Create global instance
window.clientAuth = new ClientAuth();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ClientAuth;
}
