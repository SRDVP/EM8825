// Client-Side Data Manager for GitHub Pages (No Server Required)
// All data stored in browser localStorage with export/import capabilities

class ClientDataManager {
    constructor() {
        this.predictionsKey = 'em88_predictions';
        this.usersKey = 'em88_users';
        this.settingsKey = 'em88_settings';
        this.backupKey = 'em88_backup';
        
        this.initializeDefaultData();
    }

    // Initialize default data if not exists
    initializeDefaultData() {
        if (!localStorage.getItem(this.predictionsKey)) {
            localStorage.setItem(this.predictionsKey, JSON.stringify([]));
        }
        
        if (!localStorage.getItem(this.usersKey)) {
            const defaultUsers = [
                {
                    id: '1',
                    username: 'admin',
                    password: 'em88admin2025',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: '2',
                    username: 'manager',
                    password: 'em88manager',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: '3',
                    username: 'superadmin',
                    password: 'em88super123',
                    role: 'superadmin',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
        }
    }

    // Predictions Management
    getAllPredictions() {
        try {
            const data = localStorage.getItem(this.predictionsKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error reading predictions:', error);
            return [];
        }
    }

    savePrediction(prediction) {
        try {
            const predictions = this.getAllPredictions();
            
            // Add unique ID and timestamp
            const newPrediction = {
                ...prediction,
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                timestamp: new Date().toISOString(),
                ip: 'localhost',
                userAgent: navigator.userAgent
            };
            
            predictions.push(newPrediction);
            localStorage.setItem(this.predictionsKey, JSON.stringify(predictions));
            
            // Create automatic backup
            this.createBackup();
            
            return {
                success: true,
                message: 'Prediction saved successfully',
                data: newPrediction
            };
        } catch (error) {
            console.error('Error saving prediction:', error);
            return {
                success: false,
                message: 'Error saving prediction: ' + error.message
            };
        }
    }

    deletePrediction(id) {
        try {
            const predictions = this.getAllPredictions();
            const index = predictions.findIndex(p => p.id === id);
            
            if (index === -1) {
                return {
                    success: false,
                    message: 'Prediction not found'
                };
            }
            
            predictions.splice(index, 1);
            localStorage.setItem(this.predictionsKey, JSON.stringify(predictions));
            
            return {
                success: true,
                message: 'Prediction deleted successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: 'Error deleting prediction: ' + error.message
            };
        }
    }

    clearAllPredictions() {
        try {
            localStorage.setItem(this.predictionsKey, JSON.stringify([]));
            return {
                success: true,
                message: 'All predictions cleared successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: 'Error clearing predictions: ' + error.message
            };
        }
    }

    // Duplicate checking
    isDuplicateEntry(fullName, phoneNumber) {
        const predictions = this.getAllPredictions();
        const normalizedName = fullName.toLowerCase().trim();
        const normalizedPhone = phoneNumber.replace(/\s/g, '');
        
        return predictions.some(prediction => {
            const existingName = prediction.user.name.toLowerCase().trim();
            const existingPhone = prediction.user.phone.replace(/\s/g, '');
            
            return existingName === normalizedName || existingPhone === normalizedPhone;
        });
    }

    getDuplicateInfo(fullName, phoneNumber) {
        const predictions = this.getAllPredictions();
        const normalizedName = fullName.toLowerCase().trim();
        const normalizedPhone = phoneNumber.replace(/\s/g, '');
        
        const duplicate = predictions.find(prediction => {
            const existingName = prediction.user.name.toLowerCase().trim();
            const existingPhone = prediction.user.phone.replace(/\s/g, '');
            
            return existingName === normalizedName || existingPhone === normalizedPhone;
        });
        
        if (duplicate) {
            return {
                name: duplicate.user.name,
                phone: duplicate.user.phone,
                match: `${duplicate.match.teamA} vs ${duplicate.match.teamB}`,
                prediction: `${duplicate.prediction.teamAScore} - ${duplicate.prediction.teamBScore}`,
                date: new Date(duplicate.timestamp).toLocaleDateString()
            };
        }
        
        return null;
    }

    // Statistics
    getStatistics() {
        const predictions = this.getAllPredictions();
        const today = new Date().toDateString();
        
        return {
            totalPredictions: predictions.length,
            uniqueMatches: new Set(predictions.map(p => `${p.match.teamA} vs ${p.match.teamB}`)).size,
            todayPredictions: predictions.filter(p => 
                new Date(p.timestamp).toDateString() === today
            ).length,
            recentPredictions: predictions
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 5),
            matchStats: this.getMatchStatistics(predictions),
            userStats: this.getUserStatistics(predictions)
        };
    }

    getMatchStatistics(predictions) {
        const matchStats = {};
        
        predictions.forEach(prediction => {
            const matchKey = `${prediction.match.teamA} vs ${prediction.match.teamB}`;
            if (!matchStats[matchKey]) {
                matchStats[matchKey] = {
                    match: matchKey,
                    totalPredictions: 0,
                    predictions: []
                };
            }
            
            matchStats[matchKey].totalPredictions++;
            matchStats[matchKey].predictions.push({
                score: `${prediction.prediction.teamAScore} - ${prediction.prediction.teamBScore}`,
                user: prediction.user.name,
                timestamp: prediction.timestamp
            });
        });
        
        return Object.values(matchStats);
    }

    getUserStatistics(predictions) {
        const userStats = {};
        
        predictions.forEach(prediction => {
            const userName = prediction.user.name;
            if (!userStats[userName]) {
                userStats[userName] = {
                    name: userName,
                    phone: prediction.user.phone,
                    totalPredictions: 0,
                    matches: []
                };
            }
            
            userStats[userName].totalPredictions++;
            userStats[userName].matches.push({
                match: `${prediction.match.teamA} vs ${prediction.match.teamB}`,
                prediction: `${prediction.prediction.teamAScore} - ${prediction.prediction.teamBScore}`,
                timestamp: prediction.timestamp
            });
        });
        
        return Object.values(userStats);
    }

    // Data Export/Import for sharing between devices
    exportData() {
        try {
            const data = {
                predictions: this.getAllPredictions(),
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
            
            const dataStr = JSON.stringify(data, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `em88-predictions-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            return {
                success: true,
                message: 'Data exported successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: 'Error exporting data: ' + error.message
            };
        }
    }

    importData(file) {
        return new Promise((resolve) => {
            try {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        
                        if (data.predictions && Array.isArray(data.predictions)) {
                            // Backup current data
                            this.createBackup();
                            
                            // Import new data
                            localStorage.setItem(this.predictionsKey, JSON.stringify(data.predictions));
                            
                            resolve({
                                success: true,
                                message: `Imported ${data.predictions.length} predictions successfully`
                            });
                        } else {
                            resolve({
                                success: false,
                                message: 'Invalid file format'
                            });
                        }
                    } catch (parseError) {
                        resolve({
                            success: false,
                            message: 'Error parsing file: ' + parseError.message
                        });
                    }
                };
                
                reader.onerror = () => {
                    resolve({
                        success: false,
                        message: 'Error reading file'
                    });
                };
                
                reader.readAsText(file);
            } catch (error) {
                resolve({
                    success: false,
                    message: 'Error importing data: ' + error.message
                });
            }
        });
    }

    // Backup and Restore
    createBackup() {
        try {
            const backup = {
                predictions: this.getAllPredictions(),
                timestamp: new Date().toISOString()
            };
            
            localStorage.setItem(this.backupKey, JSON.stringify(backup));
            return true;
        } catch (error) {
            console.error('Error creating backup:', error);
            return false;
        }
    }

    restoreBackup() {
        try {
            const backup = localStorage.getItem(this.backupKey);
            if (!backup) {
                return {
                    success: false,
                    message: 'No backup found'
                };
            }
            
            const backupData = JSON.parse(backup);
            localStorage.setItem(this.predictionsKey, JSON.stringify(backupData.predictions));
            
            return {
                success: true,
                message: `Restored ${backupData.predictions.length} predictions from backup`
            };
        } catch (error) {
            return {
                success: false,
                message: 'Error restoring backup: ' + error.message
            };
        }
    }

    // Storage info
    getStorageInfo() {
        try {
            const predictions = JSON.stringify(this.getAllPredictions());
            const sizeInBytes = new Blob([predictions]).size;
            const sizeInKB = (sizeInBytes / 1024).toFixed(2);
            
            return {
                totalPredictions: this.getAllPredictions().length,
                storageSize: `${sizeInKB} KB`,
                lastModified: new Date().toISOString()
            };
        } catch (error) {
            return {
                totalPredictions: 0,
                storageSize: '0 KB',
                lastModified: 'Unknown'
            };
        }
    }

    // Clear all data (for testing)
    clearAllData() {
        localStorage.removeItem(this.predictionsKey);
        localStorage.removeItem(this.backupKey);
        this.initializeDefaultData();
        
        return {
            success: true,
            message: 'All data cleared and reset to defaults'
        };
    }
}

// Create global instance
window.clientDataManager = new ClientDataManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ClientDataManager;
}
