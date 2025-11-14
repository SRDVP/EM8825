# 🚀 Cambodia Futsal Cup 2025 - Final Setup Steps

## ✅ **What You've Already Done:**
- ✅ Created Google Sheets: "Cambodia Futsal Cup 2025"
- ✅ Added correct column headers (Timestamp, Name, Phone, Team A, Team B, Score A, Score B)
- ✅ Website code is ready for integration

## 🔧 **Final Steps to Complete:**

### **Step 1: Add Google Apps Script**
1. **Open your Google Sheets**: https://docs.google.com/spreadsheets/d/1jbzY1SQn069wVf_SRXAqGHI013ozcP4OqiM8hqTJJ5U/edit
2. **Click Extensions → Apps Script**
3. **Delete any existing code**
4. **Copy and paste the code from**: `cambodia-futsal-apps-script.js`
5. **Save the script** (Ctrl+S)

### **Step 2: Deploy Web App**
1. **Click Deploy → New Deployment**
2. **Settings:**
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
3. **Click Deploy**
4. **Authorize permissions** when Google asks
5. **Copy the Web App URL** (looks like: `https://script.google.com/macros/s/AKfycby.../exec`)

### **Step 3: Update Website Code**
1. **Open file**: `js/google-sheets-fixed.js`
2. **Find line 9**: `this.scriptURL = 'PASTE_YOUR_WEB_APP_URL_HERE';`
3. **Replace** `PASTE_YOUR_WEB_APP_URL_HERE` with your actual Web App URL
4. **Save the file**

### **Step 4: Upload to GitHub**
1. **Commit all files** to your GitHub repository
2. **GitHub Pages will automatically deploy** your updated website

## 🎯 **Expected Result:**

### **Before Setup:**
```
User visits your site → Submits prediction → Saves only to their browser
You see: Nothing
```

### **After Setup:**
```
User visits your site → Submits prediction → Saves to YOUR Google Sheets
You see: All user data in real-time in your spreadsheet!
```

## 📊 **What You'll See in Your Google Sheets:**

| Timestamp | Name | Phone | Team A | Team B | Score A | Score B |
|-----------|------|-------|--------|--------|---------|---------|
| 2025-11-14 19:30:00 | John Doe | +855123456789 | Lucky FC | Sybelle | 2 | 1 |
| 2025-11-14 19:35:15 | Jane Smith | +855987654321 | Lucky FC | Sybelle | 1 | 3 |

## 🧪 **Testing:**
1. **Run the test function** in Google Apps Script: `testSetup()`
2. **Check your spreadsheet** - you should see test data appear
3. **Share your GitHub Pages link** with a friend
4. **Ask them to submit** a prediction
5. **Check your Google Sheets** - their data should appear!

## 🔗 **Your Links:**
- **Google Sheets**: https://docs.google.com/spreadsheets/d/1jbzY1SQn069wVf_SRXAqGHI013ozcP4OqiM8hqTJJ5U/edit
- **GitHub Pages** (after deployment): https://YOUR_USERNAME.github.io/em88-sports/

## 🆘 **Need Help?**
If something doesn't work:
1. Check browser console for JavaScript errors
2. Verify the Web App URL is correct
3. Make sure Google Apps Script permissions are granted
4. Test the Apps Script functions individually

**Once completed, ALL user predictions from your shared link will be collected in your "Cambodia Futsal Cup 2025" Google Sheets!** 🎉
