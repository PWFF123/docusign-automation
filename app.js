// DocuSign Automation - Frontend Logic

// State
let isAuthenticated = false;
let automationEnabled = false;
let accessToken = null;
let sharedConfig = null;

// Initialize app
window.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadSharedConfig();
});

// Authentication
function checkAuth() {
  const token = localStorage.getItem('auth_token');
  if (token) {
    isAuthenticated = true;
    showDashboard();
    refreshDashboard();
  } else {
    showLogin();
  }
}

function login() {
  // Initiate Google OAuth flow
  showNotification('Logging in with Google...', 'info');

  // Google OAuth configuration
  const CLIENT_ID = ''; // Will be configured in Vercel
  const REDIRECT_URI = window.location.origin;
  const SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/drive.file'
  ].join(' ');

  // For demo: simulate login
  // TODO: Replace with real OAuth flow
  setTimeout(() => {
    const mockToken = 'mock_token_' + Date.now();
    accessToken = mockToken;
    localStorage.setItem('auth_token', mockToken);
    localStorage.setItem('user_email', 'user@foundersfactory.com');
    localStorage.setItem('user_name', 'Team Member');

    isAuthenticated = true;
    showDashboard();
    refreshDashboard();
    showNotification('Logged in successfully!', 'success');
  }, 1000);
}

function logout() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_email');
  localStorage.removeItem('user_name');
  isAuthenticated = false;
  showLogin();
  showNotification('Logged out', 'info');
}

function showLogin() {
  document.getElementById('loginPrompt').style.display = 'flex';
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('userInfo').style.display = 'none';
  document.getElementById('loginBtn').style.display = 'block';
}

function showDashboard() {
  document.getElementById('loginPrompt').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('userInfo').style.display = 'flex';

  const userName = localStorage.getItem('user_name') || 'User';
  document.getElementById('userName').textContent = userName;
}

// Shared Configuration (loaded from backend)
async function loadSharedConfig() {
  try {
    const response = await fetch('/api/status');
    const data = await response.json();

    if (data.success) {
      sharedConfig = {
        configured: data.configured,
        driveFolderId: data.driveFolderId,
        jvPartners: data.jvPartners || []
      };
    }
  } catch (error) {
    console.error('Failed to load shared config:', error);
    // Fallback to defaults
    sharedConfig = {
      configured: true,
      jvPartners: [
        'Aviva', 'Bosch', 'Mediobanca', 'Fastweb', 'Vonovia',
        'Founders Factory Limited', 'Pico', 'Deutsche Telekom', 'FF Rio'
      ]
    };
  }
}

// Dashboard
function refreshDashboard() {
  if (!isAuthenticated) return;

  showNotification('Refreshing dashboard...', 'info');

  // Simulate API call to get dashboard data
  setTimeout(() => {
    const data = getMockDashboardData();
    updateDashboard(data);
    showNotification('Dashboard updated!', 'success');
  }, 1000);
}

function getMockDashboardData() {
  // In production, this would fetch from backend API
  const processed = parseInt(localStorage.getItem('total_processed') || '0');
  const lastRun = localStorage.getItem('last_run');
  const activity = JSON.parse(localStorage.getItem('recent_activity') || '[]');

  return {
    automationActive: automationEnabled,
    apiConfigured: sharedConfig?.configured || false,
    totalProcessed: processed,
    lastRun: lastRun ? new Date(lastRun) : null,
    recentActivity: activity.slice(0, 10)
  };
}

function updateDashboard(data) {
  // Automation status
  automationEnabled = data.automationActive;
  document.getElementById('automationStatus').textContent = data.automationActive ? 'Active' : 'Inactive';

  const statusBadge = document.getElementById('statusBadge');
  statusBadge.textContent = data.automationActive ? '✓ Running' : '✗ Stopped';
  statusBadge.className = 'stat-badge ' + (data.automationActive ? 'stat-badge-success' : 'stat-badge-danger');

  document.getElementById('toggleText').textContent = data.automationActive ? 'Disable Automation' : 'Enable Automation';

  // Total processed
  document.getElementById('totalDocs').textContent = data.totalProcessed || '0';

  // Last run
  if (data.lastRun) {
    const timeAgo = getTimeAgo(data.lastRun);
    document.getElementById('lastRun').textContent = timeAgo;
    document.getElementById('lastRunTime').textContent = data.lastRun.toLocaleTimeString();
  }

  // API status
  document.getElementById('apiStatus').textContent = data.apiConfigured ? 'Ready' : 'Not Set';

  const apiBadge = document.getElementById('apiBadge');
  apiBadge.textContent = data.apiConfigured ? '✓ Configured' : '✗ Missing';
  apiBadge.className = 'stat-badge ' + (data.apiConfigured ? 'stat-badge-success' : 'stat-badge-danger');

  // Recent activity
  updateActivityList(data.recentActivity || []);
}

function updateActivityList(activities) {
  const container = document.getElementById('activityList');

  if (!activities || activities.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📄</div>
        <p>No recent activity</p>
        <small>Process emails to see activity here</small>
      </div>
    `;
    return;
  }

  container.innerHTML = activities.map(activity => `
    <div class="activity-item">
      <div class="activity-time">${getTimeAgo(new Date(activity.timestamp))}</div>
      <div class="activity-title">📄 ${activity.fileName}</div>
      <div class="activity-details">
        <span class="activity-badge">🏢 ${activity.jvPartner}</span>
        <span class="activity-badge">🤝 ${activity.counterparty}</span>
      </div>
    </div>
  `).join('');
}

// Actions
async function processNow() {
  if (!isAuthenticated) {
    showNotification('Please login first', 'error');
    return;
  }

  const btn = document.getElementById('processBtnText');
  btn.innerHTML = '<div class="loading"></div> Processing...';

  try {
    // Call backend API to process emails
    const response = await fetch('/api/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        accessToken: accessToken
      })
    });

    const data = await response.json();

    if (data.success) {
      // Update local activity
      if (data.activity && data.activity.length > 0) {
        const recentActivity = JSON.parse(localStorage.getItem('recent_activity') || '[]');
        recentActivity.unshift(...data.activity);
        localStorage.setItem('recent_activity', JSON.stringify(recentActivity.slice(0, 20)));

        const processed = parseInt(localStorage.getItem('total_processed') || '0');
        localStorage.setItem('total_processed', (processed + data.processed).toString());
      }

      localStorage.setItem('last_run', new Date().toISOString());

      refreshDashboard();
      showNotification(data.message || 'Processing complete!', 'success');
    } else {
      throw new Error(data.message || 'Processing failed');
    }
  } catch (error) {
    console.error('Processing error:', error);
    showNotification('Processing failed: ' + error.message, 'error');
  } finally {
    btn.textContent = '▶️ Process Now';
  }
}

function toggleAutomation() {
  if (!isAuthenticated) return;

  const action = automationEnabled ? 'disable' : 'enable';

  if (!confirm(`Are you sure you want to ${action} automation?`)) {
    return;
  }

  automationEnabled = !automationEnabled;

  showNotification(
    automationEnabled ? 'Automation enabled!' : 'Automation disabled!',
    'success'
  );

  refreshDashboard();
}

function openDriveFolder() {
  if (sharedConfig && sharedConfig.driveFolderId) {
    window.open(`https://drive.google.com/drive/folders/${sharedConfig.driveFolderId}`, '_blank');
  } else {
    showNotification('Opening Legal folder in Drive...', 'info');
    // Fallback: open Drive root
    window.open('https://drive.google.com/drive/', '_blank');
  }
}

function showInfo() {
  const partners = sharedConfig?.jvPartners || [];
  const message = `
DocuSign Automation is configured for:

JV Partners:
${partners.map(p => '• ' + p).join('\n')}

Documents are automatically filed to:
Legal / [JV Partner] / [Counterparty]

Click "Process Now" to scan for new DocuSign emails.
Deduplication is automatic - no worries about duplicate filings!
  `.trim();

  alert(message);
}

// Utilities
function showNotification(message, type = 'info') {
  const container = document.getElementById('notifications');
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;

  container.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + ' mins ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + ' hours ago';
  return Math.floor(seconds / 86400) + ' days ago';
}

// Close modal on outside click
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('active');
  }
});
