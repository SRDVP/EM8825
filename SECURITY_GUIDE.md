# 🔒 EM88 Sports Security Guide

## 🛡️ Authentication & Authorization System

### **Overview**
The EM88 Sports system now includes comprehensive username/password protection with JWT-based authentication for secure data storage and access control.

## 🔐 Security Features

### **1. User Authentication**
- **Bcrypt password hashing** with salt rounds (10)
- **JWT tokens** for session management (24-hour expiration)
- **Rate limiting** on login attempts (5 attempts per 15 minutes)
- **Account lockout** after failed attempts

### **2. API Protection**
- **Bearer token authentication** for all sensitive endpoints
- **Role-based access control** (admin, superadmin)
- **Request rate limiting** (100 requests per 15 minutes)
- **Input validation** and sanitization

### **3. Data Security**
- **Encrypted password storage** (never stored in plain text)
- **Secure file permissions** for data storage
- **IP address logging** for audit trails
- **CORS protection** for cross-origin requests

## 👤 Default User Accounts

### **Admin Accounts:**
```
Username: admin
Password: em88admin2025
Role: admin

Username: manager
Password: em88manager
Role: admin

Username: superadmin
Password: em88super123
Role: superadmin
```

**⚠️ IMPORTANT: Change these default passwords immediately in production!**

## 🔧 API Authentication

### **Login Process:**
1. **POST** `/api/auth/login`
   ```json
   {
     "username": "admin",
     "password": "em88admin2025"
   }
   ```

2. **Response:**
   ```json
   {
     "success": true,
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "id": "1",
       "username": "admin",
       "role": "admin"
     }
   }
   ```

### **Protected Endpoints:**
- `GET /api/predictions` - Requires authentication
- `GET /api/statistics` - Requires authentication
- `DELETE /api/predictions/:id` - Requires admin role
- `DELETE /api/predictions` - Requires admin role

### **Using Authentication:**
Include JWT token in request headers:
```javascript
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN',
  'Content-Type': 'application/json'
}
```

## 🔒 Security Best Practices

### **Password Security:**
- **Minimum 8 characters** recommended
- **Mix of letters, numbers, symbols**
- **Regular password changes** (every 90 days)
- **No password reuse** across accounts

### **Token Management:**
- **Secure storage** in localStorage/sessionStorage
- **Automatic expiration** (24 hours)
- **Token refresh** before expiration
- **Logout clears tokens** completely

### **Server Security:**
- **Environment variables** for sensitive config
- **HTTPS in production** (SSL/TLS encryption)
- **Firewall configuration** for port access
- **Regular security updates** for dependencies

## 🚨 Security Monitoring

### **Login Attempt Tracking:**
- **Failed login logging** with IP addresses
- **Automatic lockout** after 3 failed attempts
- **5-minute lockout duration**
- **Rate limiting** prevents brute force attacks

### **Audit Trail:**
- **User login/logout events**
- **Data modification tracking**
- **IP address logging**
- **Timestamp recording**

### **Error Handling:**
- **Generic error messages** (no sensitive info leaked)
- **Proper HTTP status codes**
- **Detailed server-side logging**
- **Client-side error boundaries**

## 🔧 Configuration

### **Environment Variables:**
Create `.env` file in server directory:
```env
JWT_SECRET=your-super-secret-jwt-key-here
PORT=3000
NODE_ENV=production
```

### **Security Headers:**
```javascript
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});
```

## 🔄 Password Management

### **Change Password:**
```javascript
POST /api/auth/change-password
{
  "currentPassword": "old_password",
  "newPassword": "new_secure_password"
}
```

### **Password Reset (Future Enhancement):**
- Email-based password reset
- Temporary reset tokens
- Security questions
- SMS verification

## 📊 User Roles & Permissions

### **Admin Role:**
- ✅ View all predictions
- ✅ Delete individual predictions
- ✅ Clear all data
- ✅ View statistics
- ✅ Export data

### **SuperAdmin Role:**
- ✅ All admin permissions
- ✅ User management (future)
- ✅ System configuration (future)
- ✅ Security settings (future)

### **User Role (Future):**
- ✅ Submit predictions only
- ❌ No admin access
- ❌ No data management

## 🛠️ Troubleshooting

### **Authentication Issues:**
```bash
# Check JWT token validity
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/auth/verify

# Test login
curl -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"em88admin2025"}' \
  http://localhost:3000/api/auth/login
```

### **Common Problems:**
1. **Invalid Token**: Token expired or malformed
2. **Access Denied**: Insufficient permissions
3. **Rate Limited**: Too many requests
4. **Account Locked**: Failed login attempts

### **Solutions:**
1. **Re-login** to get new token
2. **Check user role** and permissions
3. **Wait 15 minutes** before retry
4. **Wait 5 minutes** for lockout reset

## 🔐 Production Deployment

### **Security Checklist:**
- [ ] Change all default passwords
- [ ] Set strong JWT secret
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set up monitoring/logging
- [ ] Regular security updates
- [ ] Backup encryption
- [ ] Access control lists

### **Recommended Tools:**
- **Let's Encrypt** for SSL certificates
- **Nginx** for reverse proxy
- **PM2** for process management
- **Winston** for logging
- **Helmet.js** for security headers

## 📞 Security Incident Response

### **If Compromised:**
1. **Immediately change** all passwords
2. **Revoke all JWT tokens** (restart server)
3. **Check audit logs** for suspicious activity
4. **Update security measures**
5. **Notify users** if necessary

### **Prevention:**
- **Regular security audits**
- **Dependency vulnerability scans**
- **Penetration testing**
- **Security awareness training**

## 🔍 Security Testing

### **Test Authentication:**
```bash
# Test protected endpoint without token
curl http://localhost:3000/api/statistics

# Should return 401 Unauthorized
```

### **Test Rate Limiting:**
```bash
# Make multiple rapid requests
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login
done
```

The security system is now production-ready with industry-standard authentication and authorization mechanisms!
