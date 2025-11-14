// Admin Panel JavaScript
let predictionsData = [];
let filteredData = [];
let currentPage = 1;
const itemsPerPage = 10;

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication first
    if (!checkAuthentication()) {
        window.location.href = 'admin-login.html';
        return;
    }
    
    loadPredictionsData();
    setupEventListeners();
    updateDashboardStats();
    populateFilters();
    displayCurrentUser();
});

// Check if user is authenticated
function checkAuthentication() {
    const adminSession = localStorage.getItem('adminSession');
    const rememberMe = localStorage.getItem('adminRememberMe');
    
    if (!adminSession) {
        return false;
    }
    
    try {
        const sessionData = JSON.parse(adminSession);
        const now = new Date().getTime();
        
        // Check if session is still valid
        const sessionDuration = rememberMe === 'true' ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
        
        if (now - sessionData.loginTime < sessionDuration) {
            return true;
        } else {
            // Session expired
            clearSession();
            return false;
        }
    } catch (error) {
        console.error('Error checking authentication:', error);
        clearSession();
        return false;
    }
}

// Display current user information
function displayCurrentUser() {
    const adminSession = localStorage.getItem('adminSession');
    const currentUserElement = document.getElementById('currentUser');
    
    if (adminSession && currentUserElement) {
        try {
            const sessionData = JSON.parse(adminSession);
            const loginTime = new Date(sessionData.loginTime);
            currentUserElement.innerHTML = `
                ${sessionData.username} 
                <small>(logged in ${loginTime.toLocaleDateString()} ${loginTime.toLocaleTimeString()})</small>
            `;
        } catch (error) {
            currentUserElement.textContent = 'Unknown User';
        }
    }
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Log the logout event
        const adminSession = localStorage.getItem('adminSession');
        if (adminSession) {
            try {
                const sessionData = JSON.parse(adminSession);
                logLogoutEvent(sessionData.username);
            } catch (error) {
                console.error('Error logging logout:', error);
            }
        }
        
        // Clear session data
        clearSession();
        
        // Show logout message
        showNotification('Logged out successfully!', 'success');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'admin-login.html';
        }, 1000);
    }
}

// Clear session data
function clearSession() {
    localStorage.removeItem('adminSession');
    localStorage.removeItem('adminRememberMe');
}

// Log logout event
function logLogoutEvent(username) {
    const logs = JSON.parse(localStorage.getItem('adminLoginLogs') || '[]');
    
    const logEntry = {
        timestamp: new Date().toISOString(),
        username: username,
        action: 'logout',
        ip: 'localhost',
        userAgent: navigator.userAgent
    };
    
    logs.push(logEntry);
    
    // Keep only last 50 log entries
    if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
    }
    
    localStorage.setItem('adminLoginLogs', JSON.stringify(logs));
}

// Load predictions data (client-side only)
function loadPredictionsData() {
    try {
        // Use client-side data manager (no server required)
        predictionsData = window.clientDataManager.getAllPredictions();
        filteredData = [...predictionsData];
        displayPredictions();
        updateDashboardStats();
        
        console.log('Loaded', predictionsData.length, 'predictions from client storage');
    } catch (error) {
        console.error('Error loading predictions:', error);
        predictionsData = [];
        filteredData = [];
        showNotification('Error loading data: ' + error.message, 'error');
    }
}

// Setup event listeners
function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const matchFilter = document.getElementById('matchFilter');
    const dateFilter = document.getElementById('dateFilter');

    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterPredictions, 300));
    }
    if (matchFilter) {
        matchFilter.addEventListener('change', filterPredictions);
    }
    if (dateFilter) {
        dateFilter.addEventListener('change', filterPredictions);
    }
}

// Update dashboard statistics
function updateDashboardStats() {
    const totalPredictions = predictionsData.length;
    const uniqueMatches = new Set(predictionsData.map(p => `${p.match.teamA} vs ${p.match.teamB}`)).size;
    const today = new Date().toDateString();
    const todayPredictions = predictionsData.filter(p => 
        new Date(p.timestamp).toDateString() === today
    ).length;

    document.getElementById('totalPredictions').textContent = totalPredictions;
    document.getElementById('totalMatches').textContent = uniqueMatches;
    document.getElementById('todayPredictions').textContent = todayPredictions;
}

// Populate filter dropdowns
function populateFilters() {
    const matchFilter = document.getElementById('matchFilter');
    const uniqueMatches = new Set(predictionsData.map(p => `${p.match.teamA} vs ${p.match.teamB}`));
    
    // Clear existing options (except "All Matches")
    matchFilter.innerHTML = '<option value="">All Matches</option>';
    
    uniqueMatches.forEach(match => {
        const option = document.createElement('option');
        option.value = match;
        option.textContent = match;
        matchFilter.appendChild(option);
    });
}

// Filter predictions based on search and filters
function filterPredictions() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const matchFilter = document.getElementById('matchFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;

    filteredData = predictionsData.filter(prediction => {
        // Search filter
        const matchesSearch = !searchTerm || 
            prediction.user.name.toLowerCase().includes(searchTerm) ||
            prediction.user.phone.includes(searchTerm) ||
            prediction.match.teamA.toLowerCase().includes(searchTerm) ||
            prediction.match.teamB.toLowerCase().includes(searchTerm);

        // Match filter
        const matchesMatch = !matchFilter || 
            `${prediction.match.teamA} vs ${prediction.match.teamB}` === matchFilter;

        // Date filter
        let matchesDate = true;
        if (dateFilter) {
            const predictionDate = new Date(prediction.timestamp);
            const now = new Date();
            
            switch (dateFilter) {
                case 'today':
                    matchesDate = predictionDate.toDateString() === now.toDateString();
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    matchesDate = predictionDate >= weekAgo;
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    matchesDate = predictionDate >= monthAgo;
                    break;
            }
        }

        return matchesSearch && matchesMatch && matchesDate;
    });

    currentPage = 1;
    displayPredictions();
}

// Display predictions in table
function displayPredictions() {
    const tbody = document.getElementById('predictionsTableBody');
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = filteredData.slice(startIndex, endIndex);

    tbody.innerHTML = '';

    pageData.forEach((prediction, index) => {
        const row = document.createElement('tr');
        const globalIndex = startIndex + index + 1;
        
        const predictionDate = new Date(prediction.timestamp);
        const formattedDate = predictionDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        const formattedTime = predictionDate.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });

        row.innerHTML = `
            <td>${globalIndex}</td>
            <td>
                <div class="date-time">
                    <div class="date">${formattedDate}</div>
                    <div class="time">${formattedTime}</div>
                </div>
            </td>
            <td>
                <div class="user-info">
                    <strong>${prediction.user.name}</strong>
                </div>
            </td>
            <td>
                <div class="phone-number">${prediction.user.phone}</div>
            </td>
            <td>
                <div class="match-info">
                    <div class="teams">${prediction.match.teamA} vs ${prediction.match.teamB}</div>
                    <div class="match-date">${prediction.match.date} ${prediction.match.time}</div>
                </div>
            </td>
            <td>
                <div class="prediction-score">
                    <span class="score">${prediction.prediction.teamAScore} - ${prediction.prediction.teamBScore}</span>
                </div>
            </td>
            <td>
                <div class="pool-amount">${prediction.match.pool}</div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view-btn" onclick="viewPrediction(${startIndex + index})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deletePrediction(${startIndex + index})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });

    updatePagination();
}

// Update pagination controls
function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');

    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
}

// Change page
function changePage(direction) {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        displayPredictions();
    }
}

// Export to Excel
function exportToExcel() {
    if (predictionsData.length === 0) {
        showNotification('No data to export!', 'error');
        return;
    }

    // Prepare data for Excel
    const excelData = predictionsData.map((prediction, index) => ({
        'No.': index + 1,
        'Date': new Date(prediction.timestamp).toLocaleDateString(),
        'Time': new Date(prediction.timestamp).toLocaleTimeString(),
        'Full Name': prediction.user.name,
        'Phone Number': prediction.user.phone,
        'Team A': prediction.match.teamA,
        'Team B': prediction.match.teamB,
        'Team A Score': prediction.prediction.teamAScore,
        'Team B Score': prediction.prediction.teamBScore,
        'Match Date': prediction.match.date,
        'Match Time': prediction.match.time,
        'Pool Amount': prediction.match.pool
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const colWidths = [
        { wch: 5 },   // No.
        { wch: 12 },  // Date
        { wch: 10 },  // Time
        { wch: 20 },  // Full Name
        { wch: 15 },  // Phone Number
        { wch: 15 },  // Team A
        { wch: 15 },  // Team B
        { wch: 12 },  // Team A Score
        { wch: 12 },  // Team B Score
        { wch: 12 },  // Match Date
        { wch: 10 },  // Match Time
        { wch: 10 }   // Pool Amount
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Predictions');

    // Generate filename with current date
    const now = new Date();
    const filename = `EM88_Predictions_${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}.xlsx`;

    // Save file
    XLSX.writeFile(wb, filename);
    showNotification('Excel file exported successfully!', 'success');
}

// Export to PDF
function exportToPDF() {
    if (predictionsData.length === 0) {
        showNotification('No data to export!', 'error');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('l', 'mm', 'a4'); // Landscape orientation

    // Add header
    doc.setFontSize(20);
    doc.setTextColor(220, 53, 69); // Red color
    doc.text('EM88 Sports - Correct Score Predictions', 20, 20);

    // Add date
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 20, 30);

    // Add statistics
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Predictions: ${predictionsData.length}`, 20, 45);

    // Prepare table data
    const tableData = predictionsData.map((prediction, index) => [
        index + 1,
        new Date(prediction.timestamp).toLocaleDateString(),
        new Date(prediction.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        prediction.user.name,
        prediction.user.phone,
        `${prediction.match.teamA} vs ${prediction.match.teamB}`,
        `${prediction.prediction.teamAScore} - ${prediction.prediction.teamBScore}`,
        prediction.match.pool
    ]);

    // Add table
    doc.autoTable({
        head: [['#', 'Date', 'Time', 'Name', 'Phone', 'Match', 'Prediction', 'Pool']],
        body: tableData,
        startY: 55,
        styles: {
            fontSize: 9,
            cellPadding: 3,
        },
        headStyles: {
            fillColor: [220, 53, 69], // Red header
            textColor: [255, 255, 255],
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: [248, 249, 250] // Light gray
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 15 },
            1: { cellWidth: 25 },
            2: { cellWidth: 20 },
            3: { cellWidth: 35 },
            4: { cellWidth: 30 },
            5: { cellWidth: 50 },
            6: { halign: 'center', cellWidth: 25 },
            7: { halign: 'center', cellWidth: 20 }
        }
    });

    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
        doc.text('EM88 Sports © 2025', 20, doc.internal.pageSize.height - 10);
    }

    // Generate filename
    const now = new Date();
    const filename = `EM88_Predictions_${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}.pdf`;

    // Save PDF
    doc.save(filename);
    showNotification('PDF file exported successfully!', 'success');
}

// Export to JSON
function exportToJSON() {
    if (predictionsData.length === 0) {
        showNotification('No data to export!', 'error');
        return;
    }

    const dataStr = JSON.stringify(predictionsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    
    const now = new Date();
    const filename = `EM88_Predictions_${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}.json`;
    link.download = filename;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('JSON file downloaded successfully!', 'success');
}

// View prediction details
function viewPrediction(index) {
    const prediction = filteredData[index];
    if (!prediction) return;

    const modal = document.createElement('div');
    modal.className = 'prediction-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>Prediction Details</h3>
                <button class="modal-close" onclick="this.closest('.prediction-modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="prediction-details">
                    <div class="detail-group">
                        <h4>User Information</h4>
                        <p><strong>Name:</strong> ${prediction.user.name}</p>
                        <p><strong>Phone:</strong> ${prediction.user.phone}</p>
                    </div>
                    <div class="detail-group">
                        <h4>Match Information</h4>
                        <p><strong>Teams:</strong> ${prediction.match.teamA} vs ${prediction.match.teamB}</p>
                        <p><strong>Date:</strong> ${prediction.match.date} at ${prediction.match.time}</p>
                        <p><strong>Pool:</strong> ${prediction.match.pool}</p>
                    </div>
                    <div class="detail-group">
                        <h4>Prediction</h4>
                        <p><strong>Score:</strong> ${prediction.prediction.teamAScore} - ${prediction.prediction.teamBScore}</p>
                        <p><strong>Submitted:</strong> ${new Date(prediction.timestamp).toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Delete prediction
function deletePrediction(index) {
    if (confirm('Are you sure you want to delete this prediction?')) {
        const prediction = filteredData[index];
        const globalIndex = predictionsData.findIndex(p => 
            p.timestamp === prediction.timestamp && 
            p.user.phone === prediction.user.phone
        );
        
        if (globalIndex !== -1) {
            predictionsData.splice(globalIndex, 1);
            localStorage.setItem('correctScorePredictions', JSON.stringify(predictionsData));
            loadPredictionsData();
            showNotification('Prediction deleted successfully!', 'success');
        }
    }
}

// Clear all data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL prediction data? This action cannot be undone!')) {
        if (confirm('This will permanently delete all predictions. Are you absolutely sure?')) {
            localStorage.removeItem('correctScorePredictions');
            predictionsData = [];
            filteredData = [];
            displayPredictions();
            updateDashboardStats();
            populateFilters();
            showNotification('All data cleared successfully!', 'success');
        }
    }
}

// Refresh data
function refreshData() {
    loadPredictionsData();
    showNotification('Data refreshed!', 'success');
}

// Utility functions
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
