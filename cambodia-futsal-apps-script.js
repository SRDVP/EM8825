// Google Apps Script for Cambodia Futsal Cup 2025 Predictions
// This script connects your website to your Google Sheets

function doPost(e) {
  try {
    // Get the active sheet (Cambodia Futsal Cup 2025)
    const sheet = SpreadsheetApp.getActiveSheet();
    
    // Log incoming data for debugging
    console.log('Received data:', e.parameter);
    
    // Check if this is a duplicate check request
    if (e.parameter.action === 'checkDuplicate') {
      return checkDuplicate(e.parameter.name, e.parameter.phone);
    }
    
    // Regular prediction submission
    const timestamp = e.parameter.timestamp || new Date().toISOString();
    const userName = e.parameter.userName || '';
    const userPhone = e.parameter.userPhone || '';
    const matchTeamA = e.parameter.matchTeamA || '';
    const matchTeamB = e.parameter.matchTeamB || '';
    const predictionTeamAScore = e.parameter.predictionTeamAScore || '';
    const predictionTeamBScore = e.parameter.predictionTeamBScore || '';
    
    // Validate required fields
    if (!userName || !userPhone || !matchTeamA || !matchTeamB) {
      return ContentService
        .createTextOutput(JSON.stringify({
          result: 'error',
          error: 'Missing required fields: Name, Phone, Team A, or Team B'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Check for duplicates before adding
    const duplicate = checkDuplicateEntry(userName, userPhone);
    if (duplicate.isDuplicate) {
      return ContentService
        .createTextOutput(JSON.stringify({
          result: 'error',
          error: 'Duplicate entry found',
          isDuplicate: true,
          existingData: duplicate.existingData
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Prepare data row for your spreadsheet columns
    // Columns: Timestamp | Name | Phone | Team A | Team B | Score A | Score B
    const newRow = [
      new Date(timestamp),  // Column A: Timestamp
      userName,             // Column B: Name
      userPhone,            // Column C: Phone
      matchTeamA,           // Column D: Team A
      matchTeamB,           // Column E: Team B
      predictionTeamAScore, // Column F: Score A
      predictionTeamBScore  // Column G: Score B
    ];
    
    // Add the new row to the spreadsheet
    sheet.appendRow(newRow);
    
    // Log success
    console.log('Successfully added row:', newRow);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'success',
        row: sheet.getLastRow(),
        message: 'Prediction saved to Cambodia Futsal Cup 2025 spreadsheet!',
        data: {
          name: userName,
          phone: userPhone,
          match: matchTeamA + ' vs ' + matchTeamB,
          prediction: predictionTeamAScore + ' - ' + predictionTeamBScore
        }
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Log error for debugging
    console.error('Error in doPost:', error);
    
    // Return error response
    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'error',
        error: 'Server error: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function checkDuplicateEntry(name, phone) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    const data = sheet.getDataRange().getValues();
    
    // Skip header row (row 0)
    for (let i = 1; i < data.length; i++) {
      const rowName = data[i][1];    // Column B (Name)
      const rowPhone = data[i][2];   // Column C (Phone)
      
      // Check if name or phone matches (case insensitive, no spaces)
      if (rowName && rowPhone) {
        const existingName = rowName.toString().toLowerCase().trim();
        const existingPhone = rowPhone.toString().replace(/\s/g, '');
        const inputName = name.toLowerCase().trim();
        const inputPhone = phone.replace(/\s/g, '');
        
        if (existingName === inputName || existingPhone === inputPhone) {
          return {
            isDuplicate: true,
            existingData: {
              name: rowName,
              phone: rowPhone,
              match: (data[i][3] || '') + ' vs ' + (data[i][4] || ''), // Team A vs Team B
              prediction: (data[i][5] || '') + ' - ' + (data[i][6] || ''), // Score A - Score B
              date: data[i][0] ? new Date(data[i][0]).toLocaleDateString() : 'Unknown'
            }
          };
        }
      }
    }
    
    return { isDuplicate: false };
    
  } catch (error) {
    console.error('Error in checkDuplicateEntry:', error);
    return { isDuplicate: false };
  }
}

function checkDuplicate(name, phone) {
  const result = checkDuplicateEntry(name, phone);
  
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// Test function to verify the setup works
function testSetup() {
  const sheet = SpreadsheetApp.getActiveSheet();
  
  // Add test data
  const testRow = [
    new Date(),
    'Test User',
    '+855123456789',
    'Lucky FC',
    'Sybelle',
    '2',
    '1'
  ];
  
  sheet.appendRow(testRow);
  
  console.log('Test data added successfully to Cambodia Futsal Cup 2025!');
  return 'Setup working correctly - check your spreadsheet for test data';
}

// Function to get spreadsheet info
function getSpreadsheetInfo() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  
  return {
    spreadsheetName: spreadsheet.getName(),
    sheetName: sheet.getName(),
    totalRows: sheet.getLastRow(),
    totalColumns: sheet.getLastColumn(),
    url: spreadsheet.getUrl()
  };
}
