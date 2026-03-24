// Vercel Serverless Function - Process DocuSign Emails
// This handles Gmail scanning, AI analysis, and Drive filing with deduplication

const { google } = require('googleapis');
const Anthropic = require('@anthropic-ai/sdk');

// Environment variables (configured in Vercel dashboard)
const {
  CLAUDE_API_KEY,
  DRIVE_FOLDER_ID,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  JV_PARTNERS,
  TRACKING_SHEET_ID,
  DOCUSIGN_EMAIL_QUERY = 'from:docusign.net subject:completed'
} = process.env;

const JV_PARTNERS_LIST = JV_PARTNERS ? JV_PARTNERS.split(',').map(p => p.trim()) : [];

// Initialize Claude client
const anthropic = new Anthropic({ apiKey: CLAUDE_API_KEY });

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Validate configuration
    if (!CLAUDE_API_KEY || !DRIVE_FOLDER_ID || !TRACKING_SHEET_ID) {
      return res.status(500).json({
        error: 'Configuration incomplete',
        message: 'Server configuration is missing. Contact admin.'
      });
    }

    // Initialize Google APIs
    const oauth2Client = new google.auth.OAuth2(
      GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET
    );
    oauth2Client.setCredentials({ access_token: accessToken });

    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    const sheets = google.sheets({ version: 'v4', auth: oauth2Client });

    console.log('Starting email processing...');

    // Step 1: Get already processed email IDs (deduplication)
    const processedEmails = await getProcessedEmails(sheets, TRACKING_SHEET_ID);
    console.log(`Found ${processedEmails.length} previously processed emails`);

    // Step 2: Search for DocuSign emails
    const emailsResponse = await gmail.users.messages.list({
      userId: 'me',
      q: DOCUSIGN_EMAIL_QUERY,
      maxResults: 10
    });

    if (!emailsResponse.data.messages || emailsResponse.data.messages.length === 0) {
      return res.status(200).json({
        success: true,
        processed: 0,
        message: 'No DocuSign emails found',
        activity: []
      });
    }

    console.log(`Found ${emailsResponse.data.messages.length} DocuSign emails`);

    const activity = [];
    let processedCount = 0;
    let skippedCount = 0;

    // Step 3: Process each email
    for (const message of emailsResponse.data.messages) {
      const messageId = message.id;

      // Skip if already processed (deduplication)
      if (processedEmails.includes(messageId)) {
        console.log(`Skipping ${messageId} - already processed`);
        skippedCount++;
        continue;
      }

      try {
        // Get full message
        const fullMessage = await gmail.users.messages.get({
          userId: 'me',
          id: messageId
        });

        // Extract attachments
        const attachments = await extractAttachments(gmail, fullMessage.data);

        if (attachments.length === 0) {
          console.log(`No attachments in ${messageId}`);
          continue;
        }

        console.log(`Processing ${attachments.length} attachments from ${messageId}`);

        // Process each attachment
        for (const attachment of attachments) {
          try {
            // Analyze with Claude AI
            const analysis = await analyzeDocumentWithClaude(
              attachment.content,
              attachment.filename
            );

            if (!analysis.jvPartner || !analysis.counterparty) {
              console.log(`Could not extract entities from ${attachment.filename}`);
              continue;
            }

            // File to Google Drive
            const fileUrl = await fileToGoogleDrive(
              drive,
              attachment,
              analysis.jvPartner,
              analysis.counterparty
            );

            activity.push({
              timestamp: new Date().toISOString(),
              fileName: attachment.filename,
              jvPartner: analysis.jvPartner,
              counterparty: analysis.counterparty,
              fileUrl
            });

            processedCount++;
            console.log(`Filed ${attachment.filename} to ${analysis.jvPartner}/${analysis.counterparty}`);

          } catch (attachmentError) {
            console.error(`Error processing attachment ${attachment.filename}:`, attachmentError);
          }
        }

        // Mark email as processed
        await markEmailProcessed(sheets, TRACKING_SHEET_ID, messageId);

      } catch (messageError) {
        console.error(`Error processing message ${messageId}:`, messageError);
      }
    }

    const message = processedCount > 0
      ? `Successfully processed ${processedCount} document(s)${skippedCount > 0 ? ` (skipped ${skippedCount} already processed)` : ''}`
      : `No new documents to process${skippedCount > 0 ? ` (${skippedCount} already processed)` : ''}`;

    return res.status(200).json({
      success: true,
      processed: processedCount,
      skipped: skippedCount,
      message,
      activity
    });

  } catch (error) {
    console.error('Processing error:', error);
    return res.status(500).json({
      error: 'Processing failed',
      message: error.message,
      details: error.stack
    });
  }
}

// Get list of processed email IDs from tracking sheet
async function getProcessedEmails(sheets, sheetId) {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'ProcessedEmails!A:A'
    });

    if (!response.data.values) {
      // Create headers if sheet is empty
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: 'ProcessedEmails!A1:B1',
        valueInputOption: 'RAW',
        resource: {
          values: [['Email ID', 'Processed Date']]
        }
      });
      return [];
    }

    // Skip header row, return email IDs
    return response.data.values.slice(1).map(row => row[0]).filter(Boolean);

  } catch (error) {
    console.log('Error reading tracking sheet:', error.message);
    return [];
  }
}

// Mark email as processed in tracking sheet
async function markEmailProcessed(sheets, sheetId, messageId) {
  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: 'ProcessedEmails!A:B',
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      resource: {
        values: [[messageId, new Date().toISOString()]]
      }
    });
  } catch (error) {
    console.error('Error marking email as processed:', error);
  }
}

// Extract PDF attachments from Gmail message
async function extractAttachments(gmail, message) {
  const attachments = [];

  if (!message.payload) {
    return attachments;
  }

  // Recursive function to find attachments in parts
  const findAttachments = (parts) => {
    if (!parts) return;

    for (const part of parts) {
      // Check if this part has a filename and attachment
      if (part.filename && part.filename.length > 0) {
        if (part.body && part.body.attachmentId) {
          attachments.push({
            filename: part.filename,
            mimeType: part.mimeType || 'application/pdf',
            attachmentId: part.body.attachmentId,
            messageId: message.id
          });
        }
      }

      // Recursively check nested parts
      if (part.parts) {
        findAttachments(part.parts);
      }
    }
  };

  findAttachments([message.payload]);

  // Download attachment data
  const downloadedAttachments = [];
  for (const att of attachments) {
    try {
      const attachment = await gmail.users.messages.attachments.get({
        userId: 'me',
        messageId: att.messageId,
        id: att.attachmentId
      });

      downloadedAttachments.push({
        filename: att.filename,
        mimeType: att.mimeType,
        content: Buffer.from(attachment.data.data, 'base64')
      });
    } catch (error) {
      console.error(`Error downloading attachment ${att.filename}:`, error);
    }
  }

  return downloadedAttachments;
}

// Analyze document with Claude AI
async function analyzeDocumentWithClaude(pdfBuffer, filename) {
  const prompt = `Analyze this DocuSign document (${filename}) and extract:

1. **JV Partner**: Must be EXACTLY ONE of these names (match exactly):
   ${JV_PARTNERS_LIST.map(p => `   - ${p}`).join('\n')}

2. **Counterparty**: The other company/entity in the agreement (not the JV Partner)

Look for these in the document text, signatures, and company names.

Respond ONLY with valid JSON (no other text):
{
  "jvPartner": "exact match from list",
  "counterparty": "company name"
}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'document',
            source: {
              type: 'base64',
              media_type: 'application/pdf',
              data: pdfBuffer.toString('base64')
            }
          },
          {
            type: 'text',
            text: prompt
          }
        ]
      }]
    });

    const text = message.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    throw new Error('Could not parse JSON from Claude response');

  } catch (error) {
    console.error('Claude analysis error:', error);
    return { jvPartner: null, counterparty: null };
  }
}

// File document to Google Drive with folder structure
async function fileToGoogleDrive(drive, attachment, jvPartner, counterparty) {
  // Folder structure: Legal / [JV Partner] / [Counterparty]
  const legalFolderId = DRIVE_FOLDER_ID;

  // Find or create JV Partner folder
  const jvFolderId = await findOrCreateFolder(drive, jvPartner, legalFolderId);

  // Find or create Counterparty folder
  const counterpartyFolderId = await findOrCreateFolder(drive, counterparty, jvFolderId);

  // Upload file
  const fileMetadata = {
    name: attachment.filename,
    parents: [counterpartyFolderId]
  };

  const media = {
    mimeType: attachment.mimeType,
    body: require('stream').Readable.from(attachment.content)
  };

  const file = await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: 'id, name, webViewLink'
  });

  return file.data.webViewLink;
}

// Find or create folder in Google Drive
async function findOrCreateFolder(drive, folderName, parentId) {
  try {
    // Search for existing folder
    const searchResponse = await drive.files.list({
      q: `name='${folderName.replace(/'/g, "\\'")}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
      spaces: 'drive'
    });

    if (searchResponse.data.files && searchResponse.data.files.length > 0) {
      return searchResponse.data.files[0].id;
    }

    // Create new folder
    const fileMetadata = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId]
    };

    const folder = await drive.files.create({
      requestBody: fileMetadata,
      fields: 'id'
    });

    console.log(`Created folder: ${folderName}`);
    return folder.data.id;

  } catch (error) {
    console.error(`Error with folder ${folderName}:`, error);
    throw error;
  }
}
