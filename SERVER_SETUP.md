# 🚀 EM88 Sports Server Setup Guide

## 📋 Overview
This guide will help you set up the server-side data storage for the EM88 Sports Correct Score Prediction system. The server enables multi-user data sharing and prevents duplicate entries across all users.

## 🔧 Prerequisites
- **Node.js** (version 14 or higher)
- **npm** (comes with Node.js)

### Install Node.js
1. Download from: https://nodejs.org/
2. Install the LTS version
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

## 📦 Server Installation

### Step 1: Navigate to Server Directory
```bash
cd "C:\Users\Raksa Design\Desktop\KH-futsal\server"
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Server
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

## 🌐 Server URLs
Once running, access:
- **Website**: http://localhost:3000/index.html
- **Admin Login**: http://localhost:3000/admin-login.html
- **API Base**: http://localhost:3000/api/

## 📊 API Endpoints

### Predictions
- `GET /api/predictions` - Get all predictions
- `POST /api/predictions` - Add new prediction
- `POST /api/predictions/check-duplicate` - Check for duplicates
- `DELETE /api/predictions/:id` - Delete specific prediction
- `DELETE /api/predictions` - Clear all predictions

### Statistics
- `GET /api/statistics` - Get dashboard statistics

## 💾 Data Storage
- **File**: `server/data/predictions.json`
- **Format**: JSON array of prediction objects
- **Backup**: Automatic localStorage fallback if server unavailable

## 🔒 Security Features
- **Duplicate prevention** across all users
- **Input validation** on server side
- **IP logging** for audit trail
- **CORS protection** enabled

## 🚨 Troubleshooting

### Server Won't Start
```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID <process_id> /F

# Try different port
set PORT=3001 && npm start
```

### Permission Errors
- Run command prompt as Administrator
- Check folder permissions for write access

### Data Not Syncing
- Verify server is running
- Check browser console for errors
- Ensure correct API URLs in client code

## 🔄 Deployment Options

### Option 1: Local Network
- Server accessible to devices on same network
- Use computer's IP address instead of localhost

### Option 2: Cloud Hosting
- Deploy to Heroku, Vercel, or DigitalOcean
- Update API URLs in client code
- Add environment variables for production

### Option 3: Shared Hosting
- Upload server files to web hosting
- Configure Node.js environment
- Update database connections if needed

## 📈 Scaling Considerations

### For Larger Usage:
1. **Database**: Replace JSON file with MongoDB/MySQL
2. **Authentication**: Add proper user authentication
3. **Rate Limiting**: Prevent spam submissions
4. **Caching**: Add Redis for better performance
5. **Load Balancing**: Multiple server instances

## 🔧 Configuration

### Environment Variables
Create `.env` file in server directory:
```
PORT=3000
NODE_ENV=production
DATA_PATH=./data/predictions.json
```

### Custom Port
```bash
set PORT=8080 && npm start
```

## 📝 Maintenance

### Backup Data
```bash
# Copy predictions file
copy "server\data\predictions.json" "backup\predictions_backup.json"
```

### Clear Data
```bash
# Delete all predictions
curl -X DELETE http://localhost:3000/api/predictions
```

### View Logs
- Server logs appear in console
- Add logging middleware for file logs

## 🆘 Support
If you encounter issues:
1. Check server console for error messages
2. Verify Node.js and npm versions
3. Ensure all dependencies are installed
4. Check firewall settings for port access

## 📱 Mobile Access
To access from mobile devices on same network:
1. Find your computer's IP address: `ipconfig`
2. Use IP instead of localhost: `http://192.168.1.100:3000`
3. Ensure firewall allows connections on port 3000
