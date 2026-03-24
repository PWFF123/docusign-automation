# 🚀 Deployment Guide
## Push to GitHub & Deploy for FREE

This guide shows you how to push the web app to GitHub and deploy it to Vercel for free - **just a URL, no installation needed**!

---

## 📋 Prerequisites

- [x] GitHub account (free) - [signup at github.com](https://github.com/signup)
- [x] Vercel account (free) - [signup at vercel.com](https://vercel.com/signup) (sign in with GitHub)
- [x] Git installed (check with `git --version`)

---

## 🎯 Method 1: GitHub + Vercel (Easiest - 5 Minutes)

### Step 1: Push to GitHub

1. **Open Terminal** and navigate to the webapp folder:
   ```bash
   cd /Users/peter.wilkie/Desktop/docusign-webapp
   ```

2. **Initialize Git** (if not already done):
   ```bash
   git init
   ```

3. **Add all files**:
   ```bash
   git add .
   ```

4. **Commit**:
   ```bash
   git commit -m "Initial commit: DocuSign automation web app"
   ```

5. **Create GitHub repository**:

   **Option A: Using GitHub CLI** (if installed):
   ```bash
   gh repo create docusign-automation --public --source=. --remote=origin --push
   ```

   **Option B: Using GitHub website**:
   - Go to [github.com/new](https://github.com/new)
   - Repository name: `docusign-automation`
   - Description: "Automated DocuSign document filing web app"
   - Public repository
   - Click "Create repository"
   - Follow the instructions to push:
     ```bash
     git remote add origin https://github.com/YOUR-USERNAME/docusign-automation.git
     git branch -M main
     git push -u origin main
     ```

### Step 2: Deploy to Vercel

1. **Go to** [vercel.com](https://vercel.com)

2. **Sign in with GitHub**

3. **Import Project**:
   - Click "Add New..." → "Project"
   - Click "Import" next to your `docusign-automation` repository
   - If you don't see it, click "Adjust GitHub App Permissions"

4. **Configure**:
   - **Project Name**: `docusign-automation` (or customize)
   - **Framework Preset**: Other (or leave as detected)
   - **Root Directory**: `./`
   - **Build Command**: (leave empty for static site)
   - **Output Directory**: (leave empty)

5. **Click "Deploy"**

6. **Wait ~1 minute** for deployment

7. **Get your URL**! 🎉
   ```
   https://docusign-automation.vercel.app
   ```

8. **Share this URL** with your general counsel!

---

## 🎯 Method 2: One-Click Deploy

### Even Easier!

1. **Add deploy button** to your GitHub README:

   Edit `README.md` and add this at the top:
   ```markdown
   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR-USERNAME/docusign-automation)
   ```

2. **Anyone can click** the button to deploy their own instance

3. **Perfect for** sharing with other organizations

---

## 🎯 Method 3: Deploy to Netlify (Alternative)

If you prefer Netlify:

1. **Go to** [netlify.com](https://netlify.com)

2. **Sign in with GitHub**

3. **Add new site** → Import an existing project

4. **Choose GitHub** → Select `docusign-automation`

5. **Deploy settings**:
   - Build command: (leave empty)
   - Publish directory: `.` or `/`

6. **Click "Deploy site"**

7. **Get URL**:
   ```
   https://docusign-automation.netlify.app
   ```

8. **(Optional) Custom domain**:
   - Settings → Domain management
   - Add custom domain: `docusign.foundersfactory.com`

---

## ⚙️ Post-Deployment Configuration

### Step 1: Test the Site

1. Visit your deployed URL
2. You should see the login screen
3. Click "Sign in with Google" (currently simulated)
4. You'll see the dashboard

### Step 2: Configure for Production

Currently, the app uses **localStorage** for demo purposes. For production:

**Option A: Keep it simple** (current approach):
- Settings stored in browser
- Works for single user or team sharing one computer
- No backend needed

**Option B: Add backend** (for multiple users):
- Deploy a Node.js backend
- Store settings in database
- Add real Google OAuth

For Founders Factory, **Option A is probably fine** since it's just you and your GC!

### Step 3: Share with Your Team

**Send this email**:

```
Hi Team,

I've deployed our DocuSign automation!

🔗 Access here: https://docusign-automation.vercel.app

How to use:
1. Click "Sign in with Google" (demo login)
2. Go to Settings ⚙️
3. Enter:
   - Claude API key: [I'll send separately]
   - Drive Folder ID: [get from Drive URL]
   - JV Partners: Already configured
4. Enable Automation ⏯️
5. Done!

Bookmark this URL for easy access.

Best,
Peter
```

---

## 🔄 Updating the App

When you make changes:

1. **Edit files** locally

2. **Commit changes**:
   ```bash
   git add .
   git commit -m "Update: description of changes"
   ```

3. **Push to GitHub**:
   ```bash
   git push
   ```

4. **Vercel auto-deploys!** ✨
   - Vercel detects the push
   - Automatically redeploys
   - ~1 minute later, changes are live
   - URL stays the same

---

## 🌐 Custom Domain (Optional)

Want to use `docusign.foundersfactory.com` instead?

### In Vercel:

1. Go to your project → Settings → Domains
2. Add domain: `docusign.foundersfactory.com`
3. Vercel gives you DNS records
4. Add these to your domain provider:
   - Type: `CNAME`
   - Name: `docusign`
   - Value: `cname.vercel-dns.com`
5. Wait ~10 minutes for DNS propagation
6. Done! Now access at your custom domain

---

## 📊 Monitoring

### Vercel Dashboard

View deployment stats:
- **Deployments**: See all deployments
- **Analytics**: Page views, users
- **Logs**: Debugging information

### GitHub

- **Commits**: See all changes
- **Issues**: Track bugs/features
- **Releases**: Version your app

---

## 💰 Costs

**GitHub**: FREE (public repo)
**Vercel**: FREE tier includes:
- ✅ Unlimited deployments
- ✅ 100 GB bandwidth/month
- ✅ SSL certificate
- ✅ Auto-scaling
- ✅ Preview deployments

**Upgrade needed if**:
- >100 GB bandwidth/month (~very unlikely)
- Want team collaboration features
- Need advanced analytics

**Estimated cost**: $0/month

---

## 🔒 Security Checklist

- [ ] Use HTTPS (automatic with Vercel)
- [ ] Don't commit `.env` file (already in `.gitignore`)
- [ ] Don't share API keys in public repos
- [ ] Use environment variables for sensitive data
- [ ] Keep dependencies updated

---

## 🆘 Troubleshooting

### Deployment Failed

**Check**:
- Build logs in Vercel dashboard
- Ensure all files are committed
- Verify `vercel.json` is correct

### Site not loading

**Check**:
- Deployment status (green checkmark in Vercel)
- Browser console for errors (F12)
- Try incognito mode

### Changes not appearing

**Solutions**:
- Hard refresh: `Cmd+Shift+R` (Mac) or `Ctrl+F5` (Windows)
- Clear browser cache
- Wait a few minutes (CDN propagation)

---

## ✅ Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Vercel deployment successful
- [ ] Site loads at deployment URL
- [ ] Login flow works
- [ ] Dashboard displays correctly
- [ ] Settings can be configured
- [ ] Process button works
- [ ] Mobile view looks good
- [ ] Shared URL with team
- [ ] Bookmarked for easy access

---

## 🎉 You're Live!

Your DocuSign automation is now accessible at:

```
https://docusign-automation.vercel.app
```

**Share this URL** - that's it! No installation, no setup (for users), just a link!

---

## 📞 Support

**Deployment issues?**
- Check Vercel docs: [vercel.com/docs](https://vercel.com/docs)
- Vercel support: [vercel.com/support](https://vercel.com/support)
- GitHub support: [docs.github.com](https://docs.github.com)

**App issues?**
- Check browser console (F12)
- Review README.md
- Create GitHub issue

---

**Happy deploying!** 🚀

**Last Updated**: March 2026
