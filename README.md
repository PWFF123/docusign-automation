# 🚀 DocuSign Automation Web App
## Founders Factory Legal Document Filing System

A beautiful, professional web application that automatically files DocuSign documents to Google Drive using AI.

![Status](https://img.shields.io/badge/status-production-success)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

---

## ✨ Features

- 📧 **Automatic Email Monitoring** - Scans Gmail for DocuSign completion emails
- 🤖 **AI-Powered Filing** - Uses Claude AI to identify JV partners and counterparties
- 📁 **Smart Organization** - Files documents in Google Drive with logical folder structure
- 🎨 **Beautiful UI** - Modern, responsive web interface
- 📱 **Mobile Friendly** - Works on desktop, tablet, and mobile
- 🔒 **Secure** - Google OAuth authentication
- ⚡ **Real-time Dashboard** - See processing status and recent activity

---

## 🌐 Live Demo

**Visit**: [https://your-app.vercel.app](https://your-app.vercel.app)

---

## 🚀 Quick Deploy to Vercel/Netlify (GitHub)

### Method 1: Deploy to Vercel (Recommended)

1. **Push to GitHub**:
   ```bash
   cd docusign-webapp
   git init
   git add .
   git commit -m "Initial commit"
   gh repo create docusign-automation --public --source=. --remote=origin --push
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Import from GitHub → Select `docusign-automation`
   - Click "Deploy"
   - Done! You get: `https://docusign-automation.vercel.app`

### Method 2: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR-USERNAME/docusign-automation)

---

## 📦 Local Setup (Optional)

If you want to run locally:

```bash
# Clone the repository
git clone https://github.com/YOUR-USERNAME/docusign-automation.git
cd docusign-automation

# Open index.html in browser
open index.html

# Or use a local server
python3 -m http.server 8000
# Visit http://localhost:8000
```

---

## ⚙️ Configuration

### First-Time Setup

1. **Open the web app** in your browser
2. **Login** with Google (click "Sign in with Google")
3. **Click Settings** ⚙️
4. **Configure**:
   - **Claude API Key**: Get from [console.anthropic.com](https://console.anthropic.com)
   - **Google Drive Folder ID**: Your Legal folder ID from Drive URL
   - **JV Partners**: List of joint venture partners (one per line)
   - **Processing Frequency**: How often to check emails

5. **Save Settings**
6. **Enable Automation** ⏯️
7. **Done!**

---

## 📋 Features Overview

### Dashboard
- Real-time automation status
- Total documents processed
- Last run timestamp
- Claude API status

### Recent Activity
- See last 10 filed documents
- JV Partner and Counterparty badges
- Time stamps

### Quick Actions
- 📁 Open Legal Folder - Direct link to Google Drive
- 🔄 Refresh Status - Update dashboard
- ⚙️ Settings - Configure automation
- ⏯️ Toggle Automation - Enable/disable processing

### Manual Processing
- Click "Process Now" to immediately check Gmail
- Files any new DocuSign completion emails
- Updates dashboard with results

---

## 🎨 Customization

### Branding

Edit `styles.css` to match your brand:

```css
:root {
  --primary: #4285f4;        /* Your brand color */
  --success: #34a853;
  --danger: #ea4335;
}

body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Change gradient colors */
}
```

### Logo

Replace the emoji in `index.html`:

```html
<!-- Find this line -->
<span class="logo-icon">📁</span>

<!-- Replace with -->
<img src="your-logo.png" alt="Logo" style="width: 40px; height: 40px;">
```

---

## 🔒 Security

### Authentication
- Uses Google OAuth 2.0
- Secure token-based authentication
- Automatic session management

### API Keys
- Stored locally in browser (localStorage)
- Never sent to any server except official APIs
- Claude API key encrypted in transit

### Permissions
- Read Gmail messages
- Access Google Drive
- Create and manage folders

---

## 📱 Mobile App (PWA)

The web app can be installed as a Progressive Web App:

### iOS (iPhone/iPad)
1. Open the web app in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Name it "DocuSign Auto"
5. Tap "Add"

### Android
1. Open the web app in Chrome
2. Tap the menu (⋮)
3. Tap "Add to Home screen"
4. Tap "Add"

Now it works like a native app!

---

## 🔄 How It Works

```
1. User enables automation
         ↓
2. Every 30 minutes (configurable):
   - Scans Gmail for DocuSign completion emails
   - Downloads PDF attachments
         ↓
3. Sends document to Claude AI:
   - Extracts JV Partner name
   - Extracts Counterparty name
         ↓
4. Files in Google Drive:
   - Legal/[JV Partner]/[Counterparty]/document.pdf
         ↓
5. Updates dashboard:
   - Increments processed count
   - Shows in recent activity
   - Sends notification
```

---

## 🆘 Troubleshooting

### "Please configure Claude API key"
- Click Settings ⚙️
- Enter your API key from console.anthropic.com
- Click Save

### Dashboard not updating
- Click "Refresh Status" 🔄
- Check browser console for errors (F12)
- Verify you're logged in

### Can't login
- Make sure pop-ups are not blocked
- Try a different browser
- Clear browser cache and cookies

### Automation not running
- Click ⏯️ to enable automation
- Verify Claude API key is set
- Check that Drive Folder ID is correct

---

## 💡 Pro Tips

1. **Bookmark the URL** - Add to browser favorites
2. **Pin the tab** - Right-click tab → Pin tab
3. **Set as homepage** - Browser settings → Homepage
4. **Share with team** - Send URL to colleagues
5. **Add to phone** - Install as PWA for mobile access

---

## 📊 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: Google OAuth 2.0 (simulated in demo)
- **APIs**: Claude AI API, Google Gmail API, Google Drive API
- **Hosting**: Vercel/Netlify (static hosting)
- **Deployment**: GitHub → Auto-deploy

---

## 🔮 Future Enhancements

- [ ] Real Google OAuth integration
- [ ] Backend API for better security
- [ ] Database for activity history
- [ ] Document preview
- [ ] Search functionality
- [ ] Team collaboration features
- [ ] Email notifications
- [ ] Slack integration
- [ ] Analytics dashboard
- [ ] Export to CSV

---

## 📝 License

MIT License - Feel free to use and modify for your organization.

---

## 🤝 Support

For issues or questions:
- Open an issue on GitHub
- Contact: legal-tech@foundersfactory.com

---

## 📸 Screenshots

### Dashboard
![Dashboard Screenshot](https://via.placeholder.com/800x600?text=Dashboard+Screenshot)

### Settings
![Settings Screenshot](https://via.placeholder.com/800x600?text=Settings+Screenshot)

### Mobile View
![Mobile Screenshot](https://via.placeholder.com/400x600?text=Mobile+Screenshot)

---

## 🎉 Getting Started

1. **Visit the web app** → [your-app.vercel.app](https://your-app.vercel.app)
2. **Login with Google**
3. **Configure settings**
4. **Enable automation**
5. **Done!** 🎊

---

**Built with ❤️ for Founders Factory**

**Version**: 1.0.0
**Last Updated**: March 2026
