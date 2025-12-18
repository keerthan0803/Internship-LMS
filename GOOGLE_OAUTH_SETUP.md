# Google OAuth Setup Guide

## 🔐 Setting Up Google OAuth

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable "Google+ API" or "Google Identity Services"

### Step 2: Create OAuth 2.0 Credentials

1. Navigate to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Configure consent screen if prompted:
   - User Type: **External**
   - App name: **Internship LMS**
   - Support email: Your email
   - Authorized domains: `localhost` (for development)
4. Application type: **Web application**
5. Name: **Internship LMS Web Client**

### Step 3: Configure Authorized URLs

**Authorized JavaScript origins:**
```
http://localhost:5173
http://localhost:5000
```

**Authorized redirect URIs:**
```
http://localhost:5000/api/auth/google/callback
```

### Step 4: Copy Credentials

After creating, you'll see:
- **Client ID**: `xxxxx-xxxxx.apps.googleusercontent.com`
- **Client Secret**: `GOCSPX-xxxxx`

### Step 5: Update .env Files

**Backend (.env):**
```env
GOOGLE_CLIENT_ID=your-actual-client-id-here
GOOGLE_CLIENT_SECRET=your-actual-client-secret-here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Step 6: Restart Servers

```powershell
# Backend
cd backend
npm run dev

# Frontend (new terminal)
cd frontend
npm run dev
```

---

## ✅ Testing Google OAuth

1. Navigate to `http://localhost:5173/login`
2. Click **"Sign in with Google"** button
3. Select your Google account
4. Grant permissions
5. You'll be redirected to the appropriate dashboard

---

## 🔒 Security Notes

- Never commit `.env` files to version control
- Use different credentials for production
- In production, update authorized origins and redirect URIs
- Enable 2FA on your Google account

---

## 📝 What Happens During Google OAuth

1. User clicks "Sign in with Google"
2. Redirected to Google's OAuth page
3. User grants permissions
4. Google redirects back to `/api/auth/google/callback`
5. Backend verifies user with Google
6. Backend creates/finds user in database
7. Backend generates JWT token
8. User redirected to frontend with token
9. Frontend stores token and user data
10. User logged in!

---

## 🐛 Troubleshooting

**Error: "redirect_uri_mismatch"**
- Check that callback URL in Google Console matches `.env`
- Must be exactly: `http://localhost:5000/api/auth/google/callback`

**Error: "Access blocked: This app's request is invalid"**
- Configure OAuth consent screen
- Add test users in development mode

**Error: "Authentication failed"**
- Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Restart backend server after changing `.env`
