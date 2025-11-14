const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'predictions.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'em88-sports-secret-key-2025';

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 login attempts per windowMs
    message: 'Too many login attempts, please try again later.'
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(limiter);
app.use(express.static(path.join(__dirname, '..')));

// Authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token required'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
        req.user = user;
        next();
    });
}

// Admin authentication middleware
function authenticateAdmin(req, res, next) {
    authenticateToken(req, res, (err) => {
        if (err) return;
        
        if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }
        next();
    });
}

// Ensure data directory exists
async function ensureDataDirectory() {
    const dataDir = path.dirname(DATA_FILE);
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir, { recursive: true });
    }
    
    // Initialize empty predictions file if it doesn't exist
    try {
        await fs.access(DATA_FILE);
    } catch {
        await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
    
    // Initialize users file with default admin user
    try {
        await fs.access(USERS_FILE);
    } catch {
        const defaultUsers = [
            {
                id: '1',
                username: 'admin',
                password: await bcrypt.hash('em88admin2025', 10),
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                username: 'manager',
                password: await bcrypt.hash('em88manager', 10),
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                id: '3',
                username: 'superadmin',
                password: await bcrypt.hash('em88super123', 10),
                role: 'superadmin',
                createdAt: new Date().toISOString()
            }
        ];
        await fs.writeFile(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
    }
}

// Read predictions from file
async function readPredictions() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading predictions:', error);
        return [];
    }
}

// Write predictions to file
async function writePredictions(predictions) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(predictions, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing predictions:', error);
        return false;
    }
}

// Read users from file
async function readUsers() {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading users:', error);
        return [];
    }
}

// Write users to file
async function writeUsers(users) {
    try {
        await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing users:', error);
        return false;
    }
}

// Find user by username
async function findUserByUsername(username) {
    const users = await readUsers();
    return users.find(user => user.username === username);
}

// Check for duplicate entries
function isDuplicateEntry(predictions, fullName, phoneNumber) {
    const normalizedName = fullName.toLowerCase().trim();
    const normalizedPhone = phoneNumber.replace(/\s/g, '');
    
    return predictions.some(prediction => {
        const existingName = prediction.user.name.toLowerCase().trim();
        const existingPhone = prediction.user.phone.replace(/\s/g, '');
        
        return existingName === normalizedName || existingPhone === normalizedPhone;
    });
}

// Authentication Routes

// Login endpoint
app.post('/api/auth/login', authLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }
        
        const user = await findUserByUsername(username);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user.id, 
                username: user.username, 
                role: user.role 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Verify token endpoint
app.post('/api/auth/verify', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Token is valid',
        user: req.user
    });
});

// Change password endpoint
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }
        
        const users = await readUsers();
        const userIndex = users.findIndex(u => u.id === req.user.id);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        const user = users[userIndex];
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        
        if (!isCurrentPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }
        
        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        users[userIndex].password = hashedNewPassword;
        users[userIndex].updatedAt = new Date().toISOString();
        
        const success = await writeUsers(users);
        
        if (success) {
            res.json({
                success: true,
                message: 'Password changed successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error updating password'
            });
        }
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// API Routes

// Get all predictions (requires authentication)
app.get('/api/predictions', async (req, res) => {
    try {
        const predictions = await readPredictions();
        res.json({
            success: true,
            data: predictions,
            count: predictions.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching predictions',
            error: error.message
        });
    }
});

// Add new prediction
app.post('/api/predictions', async (req, res) => {
    try {
        const { match, user, prediction } = req.body;
        
        // Validate required fields
        if (!match || !user || !prediction || !user.name || !user.phone) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }
        
        const predictions = await readPredictions();
        
        // Check for duplicates
        if (isDuplicateEntry(predictions, user.name, user.phone)) {
            return res.status(409).json({
                success: false,
                message: 'A prediction with this name and phone number already exists',
                code: 'DUPLICATE_ENTRY'
            });
        }
        
        // Create new prediction object
        const newPrediction = {
            id: Date.now().toString(),
            match,
            user: {
                name: user.name.trim(),
                phone: user.phone.trim()
            },
            prediction,
            timestamp: new Date().toISOString(),
            ip: req.ip || 'unknown'
        };
        
        predictions.push(newPrediction);
        
        const success = await writePredictions(predictions);
        
        if (success) {
            res.status(201).json({
                success: true,
                message: 'Prediction saved successfully',
                data: newPrediction
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error saving prediction'
            });
        }
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Check for duplicate entry
app.post('/api/predictions/check-duplicate', async (req, res) => {
    try {
        const { name, phone } = req.body;
        
        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Name and phone are required'
            });
        }
        
        const predictions = await readPredictions();
        const isDuplicate = isDuplicateEntry(predictions, name, phone);
        
        if (isDuplicate) {
            // Find the duplicate entry
            const normalizedName = name.toLowerCase().trim();
            const normalizedPhone = phone.replace(/\s/g, '');
            
            const duplicate = predictions.find(prediction => {
                const existingName = prediction.user.name.toLowerCase().trim();
                const existingPhone = prediction.user.phone.replace(/\s/g, '');
                
                return existingName === normalizedName || existingPhone === normalizedPhone;
            });
            
            res.json({
                success: true,
                isDuplicate: true,
                duplicateInfo: {
                    name: duplicate.user.name,
                    phone: duplicate.user.phone,
                    match: `${duplicate.match.teamA} vs ${duplicate.match.teamB}`,
                    prediction: `${duplicate.prediction.teamAScore} - ${duplicate.prediction.teamBScore}`,
                    date: new Date(duplicate.timestamp).toLocaleDateString()
                }
            });
        } else {
            res.json({
                success: true,
                isDuplicate: false
            });
        }
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Delete prediction (admin only)
app.delete('/api/predictions/:id', authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const predictions = await readPredictions();
        
        const index = predictions.findIndex(p => p.id === id);
        
        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'Prediction not found'
            });
        }
        
        predictions.splice(index, 1);
        const success = await writePredictions(predictions);
        
        if (success) {
            res.json({
                success: true,
                message: 'Prediction deleted successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error deleting prediction'
            });
        }
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Clear all predictions (admin only)
app.delete('/api/predictions', authenticateAdmin, async (req, res) => {
    try {
        const success = await writePredictions([]);
        
        if (success) {
            res.json({
                success: true,
                message: 'All predictions cleared successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error clearing predictions'
            });
        }
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Get statistics (requires authentication)
app.get('/api/statistics', authenticateToken, async (req, res) => {
    try {
        const predictions = await readPredictions();
        
        const stats = {
            totalPredictions: predictions.length,
            uniqueMatches: new Set(predictions.map(p => `${p.match.teamA} vs ${p.match.teamB}`)).size,
            todayPredictions: predictions.filter(p => 
                new Date(p.timestamp).toDateString() === new Date().toDateString()
            ).length,
            recentPredictions: predictions
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 5)
        };
        
        res.json({
            success: true,
            data: stats
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
});

// Start server
async function startServer() {
    await ensureDataDirectory();
    
    app.listen(PORT, () => {
        console.log(`🚀 EM88 Sports Server running on http://localhost:${PORT}`);
        console.log(`📊 Admin Panel: http://localhost:${PORT}/admin-login.html`);
        console.log(`🏠 Website: http://localhost:${PORT}/index.html`);
        console.log(`📁 Data stored in: ${DATA_FILE}`);
    });
}

startServer().catch(console.error);
