function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    
    // Check if this is a duplicate check request
    if (e.parameter.action === 'checkDuplicate') {
      return checkDuplicate(e.parameter.name, e.parameter.phone);
    }
    
    // Regular submission - get form data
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
    
    // Check for duplicates before adding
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
    
    // Add new row to spreadsheet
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
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'success',
        row: sheet.getLastRow(),
        message: 'Prediction saved successfully'
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Return error response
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
  
  // Skip header row (row 0)
  for (let i = 1; i < data.length; i++) {
    const rowName = data[i][1]; // Column B (Name)
    const rowPhone = data[i][2]; // Column C (Phone)
    
    // Check if name or phone matches (case insensitive, no spaces)
    if (rowName.toLowerCase().trim() === name.toLowerCase().trim() || 
        rowPhone.replace(/\s/g, '') === phone.replace(/\s/g, '')) {
      return {
        isDuplicate: true,
        existingData: {
          name: rowName,
          phone: rowPhone,
          match: data[i][3] + ' vs ' + data[i][4], // Team A vs Team B
          prediction: data[i][7] + ' - ' + data[i][8], // Score A - Score B
          date: data[i][0] // Timestamp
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
}

// Test function to verify setup
function testSetup() {
  const sheet = SpreadsheetApp.getActiveSheet();
  
  // Add test data
  const testRow = [
    new Date().toISOString(),
    'Test User',
    '+855123456789',
    'Lucky FC',
    'Sybelle',
    'Nov 15, 2025',
    '19:30',
    '2',
    '1',
    'Test Browser',
    'Test Setup'
  ];
  
  sheet.appendRow(testRow);
  
  Logger.log('Test data added successfully!');
  return 'Setup working correctly';
}
