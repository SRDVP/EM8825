# 📊 Data Collection Setup Guide

## ❌ **Current Limitation**
With GitHub Pages hosting, when users visit your shared link:
- ✅ They can access and use your website
- ✅ They can submit predictions 
- ❌ **Data only saves to THEIR browser** (not yours)
- ❌ **You cannot see their submissions**
- ❌ **Data is NOT stored in your GitHub**

## 💡 **Solutions to Collect All User Data**

### **Option 1: Google Sheets Integration (Recommended - FREE)**

**How it works:**
- All user submissions → Saved to YOUR Google Sheets
- You can see all data in real-time
- Works with GitHub Pages hosting
- Completely FREE

**Setup Steps:**

#### **Step 1: Create Google Sheets**
1. Go to [Google Sheets](https://sheets.google.com)
2. Create new spreadsheet: "EM88 Sports Predictions"
3. Add these headers in Row 1:
   ```
   A1: Timestamp
   B1: Name  
   C1: Phone
   D1: Team A
   E1: Team B
   F1: Match Date
   G1: Match Time
   H1: Score A
   I1: Score B
   J1: User Agent
   K1: Referrer
   ```

#### **Step 2: Create Google Apps Script**
1. In your Google Sheet, go to **Extensions → Apps Script**
2. Delete existing code and paste this:

```javascript
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    
    // Check for duplicate check request
    if (e.parameter.action === 'checkDuplicate') {
      return checkDuplicate(e.parameter.name, e.parameter.phone);
    }
    
    // Get form data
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
      timestamp, userName, userPhone, matchTeamA, matchTeamB, 
      matchDate, matchTime, predictionTeamAScore, predictionTeamBScore, 
      userAgent, referrer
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
    const rowName = data[i][1]; // Column B
    const rowPhone = data[i][2]; // Column C
    
    if (rowName.toLowerCase().trim() === name.toLowerCase().trim() || 
        rowPhone.replace(/\s/g, '') === phone.replace(/\s/g, '')) {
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
}
```

#### **Step 3: Deploy Web App**
1. Click **Deploy → New Deployment**
2. Choose **Type: Web App**
3. Set **Execute as: Me**
4. Set **Who has access: Anyone**
5. Click **Deploy**
6. **Copy the Web App URL** (looks like: `https://script.google.com/macros/s/.../exec`)

#### **Step 4: Update Your Website**
1. Open `js/google-sheets-fixed.js`
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with your Web App URL
3. Upload updated file to GitHub

#### **Step 5: Update Script Integration**
Add this to your `script.js` file:

```javascript
// Update the savePrediction function
async function savePrediction(prediction) {
    try {
        // Try Google Sheets first
        const result = await window.googleSheetsIntegration.submitToGoogleSheets(prediction);
        
        if (result.success) {
            // Also save locally as backup
            window.clientDataManager.savePrediction(prediction);
            return true;
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error saving prediction:', error);
        // Fallback to local storage only
        const localResult = window.clientDataManager.savePrediction(prediction);
        return localResult.success;
    }
}
```

### **Option 2: Form Services (Alternative)**

**Google Forms:**
1. Create Google Form with same fields
2. Embed form in your website
3. Responses go to Google Sheets automatically

**Typeform/JotForm:**
1. Create form on external service
2. Embed or redirect to form
3. View responses in their dashboard

### **Option 3: Database Services (Advanced)**

**Firebase (Google):**
- Real-time database
- Free tier available
- Requires more setup

**Airtable:**
- Spreadsheet-database hybrid
- API integration available
- Free tier with limits

## 🔄 **How Data Flow Works**

### **Before (Current):**
```
User A visits your site → Submits prediction → Saves to User A's browser only
User B visits your site → Submits prediction → Saves to User B's browser only
You: Cannot see any user data
```

### **After (With Google Sheets):**
```
User A visits your site → Submits prediction → Saves to YOUR Google Sheets
User B visits your site → Submits prediction → Saves to YOUR Google Sheets  
You: Can see ALL user data in real-time in Google Sheets
```

## 📊 **What You'll See in Google Sheets**

| Timestamp | Name | Phone | Team A | Team B | Score A | Score B |
|-----------|------|-------|--------|--------|---------|---------|
| 2025-11-14 19:30 | John Doe | +855123456789 | Lucky FC | Sybelle | 2 | 1 |
| 2025-11-14 19:35 | Jane Smith | +855987654321 | Lucky FC | Sybelle | 1 | 3 |

## 🔒 **Privacy & Security**

**Google Sheets Benefits:**
- ✅ **Your data** - stored in YOUR Google account
- ✅ **Private access** - only you can see the spreadsheet
- ✅ **Backup** - Google handles data backup
- ✅ **Export** - download as Excel/CSV anytime

**User Privacy:**
- Users know their data is being collected
- Add privacy notice to your form
- Comply with local data protection laws

## 🚀 **Testing the Setup**

1. **Deploy your website** to GitHub Pages
2. **Share the link** with a friend
3. **Ask them to submit** a test prediction
4. **Check your Google Sheets** - you should see their data!

## 📱 **Mobile & Desktop**

The Google Sheets integration works on:
- ✅ **All browsers** (Chrome, Firefox, Safari, Edge)
- ✅ **Mobile devices** (iOS, Android)
- ✅ **Desktop computers**
- ✅ **Tablets**

## 💰 **Cost Breakdown**

**GitHub Pages:** FREE
**Google Sheets:** FREE
**Google Apps Script:** FREE
**Total Cost:** $0.00

## 🔧 **Troubleshooting**

**Data not appearing in Google Sheets?**
- Check Web App URL is correct
- Verify Apps Script permissions
- Test the Web App URL directly

**Duplicate detection not working?**
- Ensure Google Apps Script includes duplicate check functions
- Test with same name/phone number

**Users getting errors?**
- Check browser console for JavaScript errors
- Verify all files uploaded to GitHub correctly

This setup allows you to collect ALL user data from your shared GitHub Pages link into YOUR Google Sheets for free! 📊
