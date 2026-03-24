// API endpoint to get processing status and recent activity
// This connects to the Google Apps Script backend

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // In production, this would fetch from Google Apps Script Web App
    // For now, return configured status
    const { DRIVE_FOLDER_ID, JV_PARTNERS } = process.env;

    return res.status(200).json({
      success: true,
      configured: !!DRIVE_FOLDER_ID,
      driveFolderId: DRIVE_FOLDER_ID,
      jvPartners: JV_PARTNERS ? JV_PARTNERS.split(',').map(p => p.trim()) : []
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      error: 'Failed to get status',
      message: error.message
    });
  }
}
