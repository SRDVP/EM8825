// Google Sheets Integration for Collecting User Data
// This allows all user submissions to be stored in your Google Sheets

class GoogleSheetsIntegration {
    constructor() {
        // You'll need to replace this with your Google Apps Script Web App URL
        this.scriptURL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
        this.fallbackStorage = 'em88_predictions_fallback';
    }

    // Submit prediction to Google Sheets
    async submitToGoogleSheets(prediction) {
        try {
            const formData = new FormData();
            
            // Prepare data for Google Sheets
            formData.append('timestamp', new Date().toISOString());
            formData.append('userName', prediction.user.name);
            formData.append('userPhone', prediction.user.phone);
            formData.append('matchTeamA', prediction.match.teamA);
            formData.append('matchTeamB', prediction.match.teamB);
            formData.append('matchDate', prediction.match.date);
            formData.append('matchTime', prediction.match.time);
            formData.append('predictionTeamAScore', prediction.prediction.teamAScore);
            formData.append('predictionTeamBScore', prediction.prediction.teamBScore);
            formData.append('userAgent', navigator.userAgent);
            formData.append('referrer', document.referrer || 'direct');
            
            const response = await fetch(this.scriptURL, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.result === 'success') {
                console.log('Data submitted to Google Sheets successfully');
                return {
                    success: true,
                    message: 'Prediction submitted successfully!',
                    id: result.row || Date.now().toString()
                };
            } else {
                throw new Error(result.error || 'Google Sheets submission failed');
            }
            
        } catch (error) {
            console.error('Error submitting to Google Sheets:', error);
            
            // Fallback to local storage
            this.saveFallbackData(prediction);
            
            return {
                success: true,
                message: 'Prediction saved locally. Will sync when connection is restored.',
                fallback: true
            };
        }
    }

    // Save to local storage as fallback
    saveFallbackData(prediction) {
        try {
            const fallbackData = JSON.parse(localStorage.getItem(this.fallbackStorage) || '[]');
            fallbackData.push({
                ...prediction,
                id: Date.now().toString(),
                timestamp: new Date().toISOString(),
                synced: false
            });
            localStorage.setItem(this.fallbackStorage, JSON.stringify(fallbackData));
        } catch (error) {
            console.error('Error saving fallback data:', error);
        }
    }

    // Check for duplicate submissions
    async checkDuplicate(name, phone) {
        try {
            const formData = new FormData();
            formData.append('action', 'checkDuplicate');
            formData.append('name', name);
            formData.append('phone', phone);
            
            const response = await fetch(this.scriptURL, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            return {
                isDuplicate: result.isDuplicate || false,
                existingData: result.existingData || null
            };
            
        } catch (error) {
            console.error('Error checking duplicate:', error);
            // Fallback to local check only
            return { isDuplicate: false };
        }
    }

    // Sync pending fallback data
    async syncFallbackData() {
        try {
            const fallbackData = JSON.parse(localStorage.getItem(this.fallbackStorage) || '[]');
            const unsyncedData = fallbackData.filter(item => !item.synced);
            
            if (unsyncedData.length === 0) {
                return { success: true, message: 'No data to sync' };
            }
            
            let syncedCount = 0;
            
            for (const prediction of unsyncedData) {
                const result = await this.submitToGoogleSheets(prediction);
                if (result.success && !result.fallback) {
                    // Mark as synced
                    const index = fallbackData.findIndex(item => item.id === prediction.id);
                    if (index !== -1) {
                        fallbackData[index].synced = true;
                    }
                    syncedCount++;
                }
            }
            
            // Update local storage
            localStorage.setItem(this.fallbackStorage, JSON.stringify(fallbackData));
            
            return {
                success: true,
                message: `Synced ${syncedCount} predictions to Google Sheets`
            };
            
        } catch (error) {
            return {
                success: false,
                message: 'Error syncing data: ' + error.message
            };
        }
    }

    // Get setup instructions
    getSetupInstructions() {
        return {
            title: "Google Sheets Setup Instructions",
            steps: [
                "1. Create a new Google Sheets document",
                "2. Add headers: Timestamp, Name, Phone, Team A, Team B, Match Date, Match Time, Score A, Score B, User Agent, Referrer",
                "3. Go to Extensions → Apps Script",
                "4. Paste the provided Google Apps Script code",
                "5. Deploy as Web App with 'Anyone' access",
                "6. Copy the Web App URL and update the scriptURL in this file",
                "7. Test the integration"
            ],
            scriptCode: this.getGoogleAppsScriptCode()
        };
    }

    // Google Apps Script code for the spreadsheet
    getGoogleAppsScriptCode() {
        return `function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    
    // Check if this is a duplicate check request
    if (e.parameter.action === 'checkDuplicate') {
      return checkDuplicate(e.parameter.name, e.parameter.phone);
    }
    
    // Regular submission
    const timestamp = e.parameter.timestamp || new Date().toISOString();
    const userName = e.parameter.userName || '';
    const userPhone = e.parameter.userPhone || '';
    const matchTeamA = e.parameter.matchTeamA || '';
    const matchTeamB = e.parameter.matchTeamB || '';
    const matchDate = e.parameter.matchDate || '';
    const matchTime = e.parameter.matchTime || '';
    const predictionTeamAScore = e.parameter.predictionTeamAScore || '';
    const predictionTeamBScore = e.parameter.predictionTeamBScore || '';
    const userAgent = e.parameter.userAgent || '';
    const referrer = e.parameter.referrer || '';
    
    // Check for duplicates
    const duplicate = checkDuplicateEntry(userName, userPhone);
    if (duplicate.isDuplicate) {
      return ContentService
        .createTextOutput(JSON.stringify({
          result: 'error',
          error: 'Duplicate entry found',
          existingData: duplicate.existingData
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Add new row
    const newRow = [
      timestamp,
      userName,
      userPhone,
      matchTeamA,
      matchTeamB,
      matchDate,
      matchTime,
      predictionTeamAScore,
      predictionTeamBScore,
      userAgent,
      referrer
    ];
    
    sheet.appendRow(newRow);
    
    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'success',
        row: sheet.getLastRow()
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'error',
        error: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function checkDuplicateEntry(name, phone) {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  // Skip header row
  for (let i = 1; i < data.length; i++) {
    const rowName = data[i][1]; // Column B (userName)
    const rowPhone = data[i][2]; // Column C (userPhone)
    
    if (rowName.toLowerCase().trim() === name.toLowerCase().trim() || 
        rowPhone.replace(/\\s/g, '') === phone.replace(/\\s/g, '')) {
      return {
        isDuplicate: true,
        existingData: {
          name: rowName,
          phone: rowPhone,
          match: data[i][3] + ' vs ' + data[i][4],
          prediction: data[i][7] + ' - ' + data[i][8],
          date: data[i][0]
        }
      };
    }
  }
  
  return { isDuplicate: false };
}

function checkDuplicate(name, phone) {
  const result = checkDuplicateEntry(name, phone);
  
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}`;
    }
}

// Create global instance
window.googleSheetsIntegration = new GoogleSheetsIntegration();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GoogleSheetsIntegration;
}`;
