// Google Sheets Integration for Collecting User Data
// This allows all user submissions to be stored in your Google Sheets

class GoogleSheetsIntegration {
    constructor() {
        // Cambodia Futsal Cup 2025 Google Sheets Integration
        // IMPORTANT: Replace with your actual Web App URL from Step 2 above
        // Your spreadsheet: https://docs.google.com/spreadsheets/d/1jbzY1SQn069wVf_SRXAqGHI013ozcP4OqiM8hqTJJ5U/edit
        this.scriptURL = 'REPLACE_WITH_YOUR_WEB_APP_URL_FROM_DEPLOYMENT';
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

    // Get Google Apps Script code (as separate string)
    getGoogleAppsScriptCode() {
        return 'function doPost(e) {\n' +
               '  try {\n' +
               '    const sheet = SpreadsheetApp.getActiveSheet();\n' +
               '    \n' +
               '    if (e.parameter.action === "checkDuplicate") {\n' +
               '      return checkDuplicate(e.parameter.name, e.parameter.phone);\n' +
               '    }\n' +
               '    \n' +
               '    const timestamp = e.parameter.timestamp || new Date().toISOString();\n' +
               '    const userName = e.parameter.userName || "";\n' +
               '    const userPhone = e.parameter.userPhone || "";\n' +
               '    const matchTeamA = e.parameter.matchTeamA || "";\n' +
               '    const matchTeamB = e.parameter.matchTeamB || "";\n' +
               '    const matchDate = e.parameter.matchDate || "";\n' +
               '    const matchTime = e.parameter.matchTime || "";\n' +
               '    const predictionTeamAScore = e.parameter.predictionTeamAScore || "";\n' +
               '    const predictionTeamBScore = e.parameter.predictionTeamBScore || "";\n' +
               '    const userAgent = e.parameter.userAgent || "";\n' +
               '    const referrer = e.parameter.referrer || "";\n' +
               '    \n' +
               '    const duplicate = checkDuplicateEntry(userName, userPhone);\n' +
               '    if (duplicate.isDuplicate) {\n' +
               '      return ContentService.createTextOutput(JSON.stringify({\n' +
               '        result: "error",\n' +
               '        error: "Duplicate entry found",\n' +
               '        existingData: duplicate.existingData\n' +
               '      })).setMimeType(ContentService.MimeType.JSON);\n' +
               '    }\n' +
               '    \n' +
               '    const newRow = [timestamp, userName, userPhone, matchTeamA, matchTeamB, matchDate, matchTime, predictionTeamAScore, predictionTeamBScore, userAgent, referrer];\n' +
               '    sheet.appendRow(newRow);\n' +
               '    \n' +
               '    return ContentService.createTextOutput(JSON.stringify({\n' +
               '      result: "success",\n' +
               '      row: sheet.getLastRow()\n' +
               '    })).setMimeType(ContentService.MimeType.JSON);\n' +
               '    \n' +
               '  } catch (error) {\n' +
               '    return ContentService.createTextOutput(JSON.stringify({\n' +
               '      result: "error",\n' +
               '      error: error.toString()\n' +
               '    })).setMimeType(ContentService.MimeType.JSON);\n' +
               '  }\n' +
               '}\n' +
               '\n' +
               'function checkDuplicateEntry(name, phone) {\n' +
               '  const sheet = SpreadsheetApp.getActiveSheet();\n' +
               '  const data = sheet.getDataRange().getValues();\n' +
               '  \n' +
               '  for (let i = 1; i < data.length; i++) {\n' +
               '    const rowName = data[i][1];\n' +
               '    const rowPhone = data[i][2];\n' +
               '    \n' +
               '    if (rowName.toLowerCase().trim() === name.toLowerCase().trim() || rowPhone.replace(/\\s/g, "") === phone.replace(/\\s/g, "")) {\n' +
               '      return {\n' +
               '        isDuplicate: true,\n' +
               '        existingData: {\n' +
               '          name: rowName,\n' +
               '          phone: rowPhone,\n' +
               '          match: data[i][3] + " vs " + data[i][4],\n' +
               '          prediction: data[i][7] + " - " + data[i][8],\n' +
               '          date: data[i][0]\n' +
               '        }\n' +
               '      };\n' +
               '    }\n' +
               '  }\n' +
               '  \n' +
               '  return { isDuplicate: false };\n' +
               '}\n' +
               '\n' +
               'function checkDuplicate(name, phone) {\n' +
               '  const result = checkDuplicateEntry(name, phone);\n' +
               '  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);\n' +
               '}';
    }
}

// Create global instance
window.googleSheetsIntegration = new GoogleSheetsIntegration();
