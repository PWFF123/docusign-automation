# Shared Team Configuration Setup

This webapp now uses **shared team configuration** to enable multiple team members to use it simultaneously without duplication!

## Key Changes

### ✅ What's New
- **No individual settings required** - configuration is shared across the team
- **Automatic deduplication** - multiple team members can process safely
- **Zero setup for users** - just login and go!
- **Centralized configuration** - managed via Vercel environment variables

### 🎯 Benefits
- Team members just need to login with Google
- No confusion about API keys or folder IDs
- Documents are never duplicated even if multiple people click "Process Now"
- Uses existing folder structure from Google Apps Script setup

---

## Setup Instructions (One-time, by Admin)

### Step 1: Get Your Google Drive Legal Folder ID

1. Open Google Drive and navigate to your **Legal** folder
2. Look at the URL, it will look like:
   ```
   https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i0j
   ```
3. Copy the folder ID (the part after `/folders/`):
   ```
   1a2b3c4d5e6f7g8h9i0j
   ```

### Step 2: Create Google Sheets Tracking Document

1. Create a new Google Sheet named "DocuSign Processing Tracker"
2. Add a sheet called "ProcessedEmails"
3. In row 1, add headers: `Email ID` and `Processed Date`
4. Get the Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/1SheetId123/edit
   ```
5. Copy the Sheet ID

### Step 3: Set Up Google OAuth (for Gmail/Drive access)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing one
3. Enable APIs:
   - Gmail API
   - Google Drive API
   - Google Sheets API
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `https://your-vercel-app.vercel.app`
5. Copy the Client ID and Client Secret

### Step 4: Configure Vercel Environment Variables

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add these variables:

   | Variable Name | Value | Example |
   |--------------|-------|---------|
   | `CLAUDE_API_KEY` | Your Claude API key | `sk-ant-api...` |
   | `DRIVE_FOLDER_ID` | Legal folder ID from Step 1 | `1a2b3c4d5e6f7g8h9i0j` |
   | `TRACKING_SHEET_ID` | Sheet ID from Step 2 | `1SheetId123` |
   | `GOOGLE_CLIENT_ID` | OAuth Client ID from Step 3 | `xxx.apps.googleusercontent.com` |
   | `GOOGLE_CLIENT_SECRET` | OAuth Client Secret | `GOCSPX-xxx` |
   | `JV_PARTNERS` | Comma-separated list | `Aviva,Bosch,Mediobanca,...` |
   | `PROCESSING_FREQUENCY` | Minutes (default: 30) | `30` |

4. Click **Save**

### Step 5: Redeploy

After adding environment variables:

```bash
cd docusign-webapp
git add .
git commit -m "Update: Shared team configuration"
git push
```

Vercel will automatically redeploy with the new configuration!

---

## How It Works

### For Team Members (Users)
1. Visit the webapp URL
2. Click "Login with Google"
3. Authorize Gmail and Drive access
4. Click "Process Now" anytime to scan for new DocuSign emails
5. Done! Documents are automatically filed.

### Behind the Scenes

1. **Deduplication**: When anyone clicks "Process Now", the system:
   - Scans Gmail for DocuSign completion emails
   - Checks the Google Sheets tracker for processed email IDs
   - Only processes emails that haven't been processed yet
   - Marks processed emails in the tracker

2. **Shared Configuration**:
   - API keys, folder IDs, JV partners are configured once in Vercel
   - All team members use the same configuration
   - No individual setup needed

3. **Folder Structure**:
   - Uses your existing Legal folder structure
   - Files documents to: `Legal / [JV Partner] / [Counterparty]`
   - Creates folders automatically if they don't exist

---

## Testing the Setup

1. **Send a test DocuSign email** to the monitored Gmail account
2. **Have two team members** login to the webapp
3. **Both click "Process Now"** at the same time
4. **Verify**: Document should only be filed once
5. **Check** the tracking sheet - email ID should be recorded

---

## Troubleshooting

### "Processing failed" error
- Check Vercel logs in the dashboard
- Verify all environment variables are set correctly
- Ensure Google OAuth credentials are correct

### Documents not appearing
- Check the Legal folder in Google Drive
- Verify DRIVE_FOLDER_ID is correct
- Check Claude API key is valid

### Duplicates still appearing
- Check TRACKING_SHEET_ID is correct
- Verify the ProcessedEmails sheet exists
- Check sheet permissions (should be accessible by service account)

---

## Maintenance

### Adding New JV Partners
1. Go to Vercel → Settings → Environment Variables
2. Edit `JV_PARTNERS`
3. Add new partner to comma-separated list
4. Vercel will auto-redeploy

### Viewing Processing History
1. Open the tracking Google Sheet
2. View all processed email IDs and dates
3. Use this to audit or debug issues

### Monitoring Usage
- Vercel dashboard shows API call counts
- Tracking sheet shows processing history
- Gmail labels show which emails were processed

---

## Security Notes

- ✅ Environment variables are encrypted in Vercel
- ✅ Never commit `.env` files to git
- ✅ OAuth tokens are scoped to Gmail/Drive only
- ✅ Each user authenticates with their own Google account
- ✅ Shared API keys are only used server-side (not exposed to browsers)

---

## Next Steps

1. ✅ Configure environment variables in Vercel
2. ✅ Share webapp URL with team
3. ✅ Have team members login and test
4. ✅ Monitor the tracking sheet
5. ✅ Celebrate automation! 🎉

---

**Questions?** Check the logs in Vercel dashboard or the tracking sheet for debugging.
