const app = document.getElementById('app');

function showToast(msg, type) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();
  const colors = {
    success: 'border-color:#10b981;background:rgba(16,185,129,.12);color:#34d399;',
    error:   'border-color:#ef4444;background:rgba(239,68,68,.12);color:#f87171;',
    info:    'border-color:#0ea5e9;background:rgba(14,165,233,.12);color:#38bdf8;',
  };
  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.style.cssText = `position:fixed;top:24px;right:24px;z-index:9999;padding:14px 22px;border-radius:12px;font-size:.88rem;font-weight:600;border-left:4px solid;backdrop-filter:blur(12px);animation:fadeIn .3s ease;max-width:380px;${colors[type]||colors.info}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function initTheme() {
  const isLight = localStorage.getItem('theme') === 'light';
  if (isLight) document.body.classList.add('light-theme');
}

function toggleTheme() {
  const body = document.body;
  body.classList.toggle('light-theme');
  const isLight = body.classList.contains('light-theme');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.textContent = isLight ? '🌙' : '☀️';
}
initTheme();

function setCurrentSession(user) {
  localStorage.setItem('blackreconCurrentUser', JSON.stringify(user));
  currentUser = user;
}

function clearCurrentSession() {
  localStorage.removeItem('blackreconCurrentUser');
  currentUser = null;
}

function getScanResults() {
  const stored = localStorage.getItem('blackreconScanResults');
  return stored ? JSON.parse(stored) : { subdomains: [], ports: [], services: [], techstack: [], rdp: [], admin: [], outdated: [] };
}

function saveScanResults(results) {
  const current = getScanResults();
  const merged = { ...current, ...results };
  localStorage.setItem('blackreconScanResults', JSON.stringify(merged));
  saveScanToMongo(merged);
}

function saveScanToMongo(scanData) {
  if (!currentUser || !currentUser.email) return;
  const domain = scanData.domain || 'unknown';
  fetch('/api/data/save-scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: currentUser.email, domain: domain, scan_data: scanData })
  }).catch(err => console.warn('MongoDB save failed (non-blocking):', err));
}

function loadScanFromMongo() {
  if (!currentUser || !currentUser.email) return Promise.resolve(null);
  return fetch(`/api/data/get-scan?email=${encodeURIComponent(currentUser.email)}`)
    .then(res => res.json())
    .then(data => {
      if (data.success && data.scan_data) {
        localStorage.setItem('blackreconScanResults', JSON.stringify(data.scan_data));
        scanResults = data.scan_data;
        return data.scan_data;
      }
      return null;
    })
    .catch(err => { console.warn('MongoDB load failed (non-blocking):', err); return null; });
}

let currentUser = null;

function checkAuth() {
  const stored = localStorage.getItem('blackreconCurrentUser');
  if (stored) {
    try {
      currentUser = JSON.parse(stored);
      return true;
    } catch {
      currentUser = null;
      return false;
    }
  }
  currentUser = null;
  return false;
}

const protectedPages = ['dashboard','newscan','subdomains','ports','services','techstack','exposures','reports','profile'];

const routes = {
  '': renderLanding,
  'login': renderLogin,
  'signup': renderSignup,
  'dashboard': renderDashboard,
  'newscan': renderNewScan,
  'subdomains': renderSubdomains,
  'ports': renderPorts,
  'services': renderServices,
  'techstack': renderTechStack,
  'exposures': renderExposures,
  'reports': renderReports,
  'profile': renderProfile,
};

function navigate() {
  const hash = location.hash.replace('#', '') || '';

  if (protectedPages.includes(hash)) {
    const isLoggedIn = checkAuth();
    if (!isLoggedIn) {
      showToast('Please log in to access the dashboard', 'error');
      location.hash = '#login';
      return;
    }
  }

  const render = routes[hash];
  if (render) {
    app.innerHTML = render();
    window.scrollTo(0, 0);
    bindPageEvents(hash);
  } else {
    app.innerHTML = renderLanding();
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', navigate);
window.addEventListener('DOMContentLoaded', navigate);

function bindPageEvents(page) {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (menuBtn && sidebar && overlay) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
      menuBtn.innerHTML = sidebar.classList.contains('open') ? IC.x : IC.menu;
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
      menuBtn.innerHTML = IC.menu;
    });
  }

  if (page === '') {
    initNetworkCanvas();
  }

  if (page === 'login') {
    const form = document.getElementById('loginForm');
    const errBox = document.getElementById('loginError');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (errBox) errBox.style.display = 'none';
        const btn = document.getElementById('loginBtn');
        const email = form.querySelector('input[type="email"]').value.trim();
        const password = form.querySelector('input[type="password"]').value;

        btn.innerHTML = '<div class="login-spinner"></div>';
        btn.disabled = true;

        fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        })
        .then(res => res.json().then(data => ({ status: res.status, data })))
        .then(({ status, data }) => {
          if (data.success) {
            setCurrentSession(data.user);
            showToast('Welcome back, ' + data.user.name + '!', 'success');
            loadScanFromMongo().then(() => {
              location.hash = '#dashboard';
            });
          } else {
            const msg = data.detail || 'Invalid email or password';
            if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
            showToast(msg, 'error');
            btn.innerHTML = 'Sign In ' + IC.arrow;
            btn.disabled = false;
          }
        })
        .catch(err => {
          console.error('Login error:', err);
          showToast('Connection error. Is the server running?', 'error');
          btn.innerHTML = 'Sign In ' + IC.arrow;
          btn.disabled = false;
        });
      });
    }
  }

  if (page === 'signup') {
    const form = document.getElementById('signupForm');
    const errBox = document.getElementById('signupError');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (errBox) errBox.style.display = 'none';
        const btn = document.getElementById('signupBtn');
        const inputs = form.querySelectorAll('input');
        const name = inputs[0].value.trim();
        const email = inputs[1].value.trim().toLowerCase();
        const password = inputs[2].value;
        const confirmPassword = inputs[3].value;

        if (!name || !email || !password || !confirmPassword) {
          showToast('All fields are required', 'error');
          return;
        }
        if (password.length < 6) {
          if (errBox) { errBox.textContent = 'Password must be at least 6 characters'; errBox.style.display = 'block'; }
          showToast('Password must be at least 6 characters', 'error');
          return;
        }
        if (password !== confirmPassword) {
          if (errBox) { errBox.textContent = 'Passwords do not match'; errBox.style.display = 'block'; }
          showToast('Passwords do not match', 'error');
          return;
        }

        btn.innerHTML = '<div class="login-spinner"></div>';
        btn.disabled = true;

        fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        })
        .then(res => res.json().then(data => ({ status: res.status, data })))
        .then(({ status, data }) => {
          if (data.success) {
            setCurrentSession(data.user);
            showToast('Account created! Welcome, ' + data.user.name + '!', 'success');
            setTimeout(() => { location.hash = '#dashboard'; }, 600);
          } else {
            const msg = data.detail || 'Signup failed';
            if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
            showToast(msg, 'error');
            btn.innerHTML = 'Create Account ' + IC.arrow;
            btn.disabled = false;
          }
        })
        .catch(err => {
          console.error('Signup error:', err);
          showToast('Connection error. Is the server running?', 'error');
          btn.innerHTML = 'Create Account ' + IC.arrow;
          btn.disabled = false;
        });
      });
    }
  }

  if (page === 'subdomains' || page === 'ports' || page === 'services' || page === 'techstack' || page === 'exposures' || page === 'reports') {
    const stored = getScanResults();
    if (stored.results || stored.ports || stored.services || stored.techstack || stored.rdp || stored.admin || stored.outdated) {
      scanResults = stored;
    }
  }

  if (page === 'profile') {
    loadProfileData();
    const pwForm = document.getElementById('changePasswordForm');
    if (pwForm) {
      pwForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = pwForm.querySelectorAll('input');
        const currentPassword = inputs[0].value;
        const newPassword = inputs[1].value;
        const confirmNewPassword = inputs[2].value;

        if (!currentPassword || !newPassword || !confirmNewPassword) {
          showToast('All fields are required', 'error');
          return;
        }
        if (newPassword.length < 6) {
          showToast('New password must be at least 6 characters', 'error');
          return;
        }
        if (newPassword !== confirmNewPassword) {
          showToast('New passwords do not match', 'error');
          return;
        }

        fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: currentUser.email,
            current_password: currentPassword,
            new_password: newPassword
          })
        })
        .then(res => res.json().then(data => ({ status: res.status, data })))
        .then(({ status, data }) => {
          if (data.success) {
            showToast('Password updated successfully!', 'success');
            inputs.forEach(i => i.value = '');
          } else {
            showToast(data.detail || 'Password change failed', 'error');
          }
        })
        .catch(err => {
          console.error('Change password error:', err);
          showToast('Connection error', 'error');
        });
      });
    }
  }
}

function loadProfileData() {
  if (!currentUser) checkAuth();
  if (currentUser) {
    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const headerName = document.getElementById('profileHeaderName');
    const headerRole = document.getElementById('profileHeaderRole');
    const avatarEl = document.getElementById('profileAvatar');
    if (nameEl) nameEl.value = currentUser.name;
    if (emailEl) emailEl.value = currentUser.email;
    if (headerName) headerName.textContent = currentUser.name;
    if (headerRole) headerRole.textContent = currentUser.role || 'Security Analyst';
    if (avatarEl) avatarEl.textContent = currentUser.name.split(' ').map(n=>n[0]).join('');
  }
}

function doLogout() {
  clearCurrentSession();
  showToast('Logged out successfully', 'info');
  location.hash = '#';
}

function selectScanType(btn) {
  document.querySelectorAll('.scan-type-btn').forEach(b => b.classList.remove('active-type'));
  btn.classList.add('active-type');
  btn.style.background = 'rgba(14,165,233,.12)';
  btn.style.borderColor = '#0ea5e9';
  btn.style.color = '#38bdf8';
  document.querySelectorAll('.scan-type-btn:not(.active-type)').forEach(b => {
    b.style.background = '';
    b.style.borderColor = '';
    b.style.color = '';
  });
}

function toggleModule(card) {
  card.classList.toggle('selected');
}

let scanResults = getScanResults();

function startScan() {
  const target = document.getElementById('scanTarget');
  if (!target || !target.value.trim()) {
    target.style.borderColor = '#ef4444';
    target.style.boxShadow = '0 0 0 3px rgba(239,68,68,.15)';
    target.focus();
    setTimeout(() => { target.style.borderColor = ''; target.style.boxShadow = ''; }, 2000);
    return;
  }

  const domain = target.value.trim();

  const selectedModules = [];
  document.querySelectorAll('.module-card.selected').forEach(card => {
    selectedModules.push(card.getAttribute('data-id'));
  });

  if (selectedModules.length === 0) {
    showToast('Please select at least one module', 'error');
    return;
  }

  const btn = document.getElementById('startScanBtn');
  const loader = document.getElementById('scanLoading');
  const status = document.getElementById('scanStatus');
  btn.style.display = 'none';
  loader.style.display = 'flex';

  const steps = [];

  if (selectedModules.includes('subdomains')) {
    steps.push(() => runSubdomainScan(domain, status));
  }
  if (selectedModules.includes('ports')) {
    steps.push(() => runPortScan(domain, status));
  }
  if (selectedModules.includes('services')) {
    steps.push(() => runServiceScan(domain, status));
  }
  if (selectedModules.includes('techstack')) {
    steps.push(() => runTechStackScan(domain, status));
  }
  if (selectedModules.includes('rdp')) {
    steps.push(() => runRdpScan(domain, status));
  }
  if (selectedModules.includes('admin')) {
    steps.push(() => runAdminScan(domain, status));
  }
  if (selectedModules.includes('outdated')) {
    steps.push(() => runOutdatedScan(domain, status));
  }

  if (steps.length === 0) {
    showToast('Selected modules are not yet supported.', 'info');
    btn.style.display = '';
    loader.style.display = 'none';
    return;
  }

  let chain = Promise.resolve();
  steps.forEach((stepFn, idx) => {
    chain = chain.then(() => {
      status.textContent = `Running module ${idx + 1} of ${steps.length}...`;
      return stepFn();
    });
  });

  chain
    .then(() => {
      const redirectPage = selectedModules.includes('subdomains') ? 'subdomains'
        : selectedModules.includes('ports') ? 'ports'
        : selectedModules.includes('services') ? 'services'
        : selectedModules.includes('techstack') ? 'techstack'
        : (selectedModules.includes('rdp') || selectedModules.includes('admin') || selectedModules.includes('outdated')) ? 'exposures'
        : 'dashboard';
      
      status.textContent = 'All scans complete! Redirecting...';
      showToast('All selected scans completed successfully!', 'success');
      setTimeout(() => { location.hash = '#' + redirectPage; }, 1000);
    })
    .catch(err => {
      console.error('Scan chain error:', err);
      status.textContent = 'Some scans encountered errors.';
      btn.style.display = '';
      loader.style.display = 'none';
    });
}

function runSubdomainScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running subfinder — enumerating subdomains...';

    const scanMsgs = [
      'Running subfinder — enumerating subdomains...',
      'Discovering DNS records...',
      'Querying certificate transparency logs...',
      'Gathering subdomains from passive sources...',
      'Running httpx — probing live hosts...',
      'Checking HTTP/HTTPS responses...',
      'Detecting web servers & technologies...',
      'Finalizing subdomain results...',
    ];
    let msgIdx = 0;
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % scanMsgs.length;
      status.textContent = scanMsgs[msgIdx];
    }, 3000);

    fetch('/api/scan/subdomains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain })
    })
    .then(res => res.json())
    .then(data => {
      clearInterval(msgInterval);
      if (data.success) {
        scanResults = {
          ...scanResults,
          domain: data.domain,
          results: data.results || [],
          totalFound: data.totalFound || 0,
          liveCount: data.liveCount || 0,
          deadCount: data.deadCount || 0,
          scannedAt: data.scannedAt || new Date().toISOString()
        };
        saveScanResults(scanResults);
        status.textContent = `✅ Subdomains: ${data.totalFound} found (${data.liveCount} live)`;
        showToast(`Subdomain scan complete! ${data.totalFound} found for ${domain}`, 'success');
        resolve();
      } else {
        showToast(data.message || 'Subdomain scan failed', 'error');
        resolve();
      }
    })
    .catch(err => {
      clearInterval(msgInterval);
      console.error('Subdomain scan error:', err);
      showToast('Subdomain scan connection error', 'error');
      resolve();
    });
  });
}

function runPortScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running Nmap — scanning top 1000 ports...';

    fetch('/api/scan/ports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const ports = data.results || [];
        saveScanResults({ ports, domain: data.domain, portsScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ Ports: ${ports.length} open ports found`;
        showToast(`Port scan complete! ${ports.length} open ports`, 'success');
      } else {
        showToast(data.detail || 'Port scan failed', 'error');
      }
      resolve();
    })
    .catch(err => {
      console.error('Port scan error:', err);
      showToast('Port scan connection error', 'error');
      resolve();
    });
  });
}

function runServiceScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running Nmap -sV — detecting service versions...';

    fetch('/api/scan/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const services = data.results || [];
        saveScanResults({ services, domain: data.domain, servicesScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ Services: ${services.length} detected`;
        showToast(`Service scan complete! ${services.length} services`, 'success');
      } else {
        showToast(data.detail || 'Service scan failed', 'error');
      }
      resolve();
    })
    .catch(err => {
      console.error('Service scan error:', err);
      showToast('Service scan connection error', 'error');
      resolve();
    });
  });
}

function runTechStackScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running Wappalyzer — detecting technologies...';

    const liveSubs = (scanResults && scanResults.results)
      ? scanResults.results.filter(r => r.status === 'Live').map(r => r.subdomain)
      : [];

    fetch('/api/scan/techstack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain, live_subdomains: liveSubs })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const techstack = data.results || [];
        saveScanResults({ techstack, domain: data.domain, techstackScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ Tech Stack: ${techstack.length} technologies detected`;
        showToast(`Tech detection complete! ${techstack.length} technologies found`, 'success');
      } else {
        showToast(data.message || 'Tech stack detection failed', 'error');
        status.textContent = '⚠️ Tech detection failed: ' + (data.message || 'Wappalyzer error');
      }
      resolve();
    })
    .catch(err => {
      console.error('Tech stack scan error:', err);
      showToast('Tech stack scan connection error', 'error');
      resolve();
    });
  });
}

function runRdpScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running Nmap on port 3389 — checking RDP exposure...';

    fetch('/api/scan/rdp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const rdp = data.results || [];
        saveScanResults({ rdp, domain: data.domain, rdpScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ RDP: ${rdp.length} open ports detected`;
        showToast(`RDP scan complete! ${rdp.length} open ports`, 'success');
      } else {
        showToast(data.detail || 'RDP scan failed', 'error');
        status.textContent = '⚠️ RDP detection failed: ' + (data.detail || 'Nmap error');
      }
      resolve();
    })
    .catch(err => {
      console.error('RDP scan error:', err);
      showToast('RDP scan connection error', 'error');
      resolve();
    });
  });
}

function runAdminScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running FFuf — checking for exposed admin panels...';

    const liveSubs = (scanResults && scanResults.results)
      ? scanResults.results.filter(r => r.status === 'Live').map(r => r.subdomain)
      : [];

    fetch('/api/scan/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain, live_subdomains: liveSubs })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const admin = data.results || [];
        saveScanResults({ admin, domain: data.domain, adminScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ Admin Panels: ${admin.length} exposed paths detected`;
        showToast(`Admin scan complete! ${admin.length} paths found`, 'success');
      } else {
        showToast(data.detail || 'Admin scan failed', 'error');
        status.textContent = '⚠️ Admin detection failed: ' + (data.detail || 'ffuf error');
      }
      resolve();
    })
    .catch(err => {
      console.error('Admin scan error:', err);
      showToast('Admin scan connection error', 'error');
      resolve();
    });
  });
}

function runOutdatedScan(domain, status) {
  return new Promise((resolve, reject) => {
    status.textContent = 'Running Nmap Scripting Engine — checking for known vulnerabilities (Vulners)...';

    fetch('/api/scan/outdated', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain, services: scanResults.services || [] })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const outdated = data.results || [];
        saveScanResults({ outdated, domain: data.domain, outdatedScannedAt: data.scannedAt });
        scanResults = getScanResults();
        status.textContent = `✅ Outdated Software: ${outdated.length} vulnerable components detected`;
        showToast(`Outdated Software scan complete! ${outdated.length} vulnerabilities found`, 'success');
      } else {
        showToast(data.detail || 'Outdated scan failed', 'error');
        status.textContent = '⚠️ Outdated Software detection failed';
      }
      resolve();
    })
    .catch(err => {
      console.error('Outdated scan error:', err);
      showToast('Outdated Software scan connection error', 'error');
      resolve();
    });
  });
}

function filterSubdomains() {
  const q = document.getElementById('subSearch').value.toLowerCase();
  const rows = document.querySelectorAll('#subTable tbody tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(q) ? '' : 'none';
  });
}

function escXml(str) {
  if (str == null) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
}

function generateReportXml(moduleId) {
  const sr = (typeof scanResults !== 'undefined') ? scanResults : {};
  const domain = sr.domain || 'unknown';
  const now = new Date().toISOString();
  let body = '';

  switch (moduleId) {
    case 'subdomains': {
      const items = sr.results || [];
      const scanTime = sr.scannedAt || now;
      body += `  <scan type="subdomains" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(r => {
        body += `    <subdomain>\n`;
        body += `      <hostname>${escXml(r.subdomain)}</hostname>\n`;
        body += `      <status>${escXml(r.status)}</status>\n`;
        body += `      <statusCode>${r.statusCode || 0}</statusCode>\n`;
        body += `      <url>${escXml(r.url)}</url>\n`;
        body += `      <title>${escXml(r.title)}</title>\n`;
        body += `      <webServer>${escXml(r.webServer)}</webServer>\n`;
        body += `      <ip>${escXml(r.ip)}</ip>\n`;
        if (r.tech && r.tech.length > 0) {
          body += `      <technologies>\n`;
          r.tech.forEach(t => { body += `        <tech>${escXml(t)}</tech>\n`; });
          body += `      </technologies>\n`;
        }
        body += `    </subdomain>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'ports': {
      const items = sr.ports || [];
      const scanTime = sr.portsScannedAt || now;
      body += `  <scan type="ports" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(p => {
        body += `    <port>\n`;
        body += `      <ip>${escXml(p.ip)}</ip>\n`;
        body += `      <number>${p.port}</number>\n`;
        body += `      <protocol>${escXml(p.protocol)}</protocol>\n`;
        body += `      <status>${escXml(p.status)}</status>\n`;
        body += `      <risk>${escXml(p.risk)}</risk>\n`;
        body += `      <description>${escXml(p.desc)}</description>\n`;
        body += `    </port>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'services': {
      const items = sr.services || [];
      const scanTime = sr.servicesScannedAt || now;
      body += `  <scan type="services" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(s => {
        body += `    <service>\n`;
        body += `      <ip>${escXml(s.ip)}</ip>\n`;
        body += `      <port>${s.port}</port>\n`;
        body += `      <name>${escXml(s.service)}</name>\n`;
        body += `      <version>${escXml(s.version)}</version>\n`;
        body += `      <outdated>${!!s.outdated}</outdated>\n`;
        body += `    </service>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'techstack': {
      const items = sr.techstack || [];
      const scanTime = sr.techstackScannedAt || now;
      body += `  <scan type="techstack" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(t => {
        body += `    <technology>\n`;
        body += `      <name>${escXml(t.name)}</name>\n`;
        body += `      <version>${escXml(t.version)}</version>\n`;
        body += `      <category>${escXml(t.category)}</category>\n`;
        if (t.categories && t.categories.length > 0) {
          body += `      <categories>\n`;
          t.categories.forEach(c => { body += `        <category>${escXml(c)}</category>\n`; });
          body += `      </categories>\n`;
        }
        if (t.foundOn && t.foundOn.length > 0) {
          body += `      <foundOn>\n`;
          t.foundOn.forEach(h => { body += `        <host>${escXml(h)}</host>\n`; });
          body += `      </foundOn>\n`;
        }
        body += `    </technology>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'rdp': {
      const items = sr.rdp || [];
      const scanTime = sr.rdpScannedAt || now;
      body += `  <scan type="rdp" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(e => {
        body += `    <rdpExposure>\n`;
        body += `      <ip>${escXml(e.ip)}</ip>\n`;
        body += `      <port>${e.port}</port>\n`;
        body += `      <protocol>${escXml(e.protocol)}</protocol>\n`;
        body += `      <state>${escXml(e.state)}</state>\n`;
        body += `      <service>${escXml(e.service)}</service>\n`;
        body += `      <version>${escXml(e.version)}</version>\n`;
        body += `    </rdpExposure>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'admin': {
      const items = sr.admin || [];
      const scanTime = sr.adminScannedAt || now;
      body += `  <scan type="admin" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(a => {
        body += `    <adminPanel>\n`;
        body += `      <url>${escXml(a.url)}</url>\n`;
        body += `      <path>${escXml(a.path)}</path>\n`;
        body += `      <httpStatus>${a.status}</httpStatus>\n`;
        body += `      <severity>${escXml(a.severity)}</severity>\n`;
        body += `      <description>${escXml(a.desc)}</description>\n`;
        body += `    </adminPanel>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
    case 'outdated': {
      const items = sr.outdated || [];
      const scanTime = sr.outdatedScannedAt || now;
      body += `  <scan type="outdated" domain="${escXml(domain)}" scannedAt="${escXml(scanTime)}" total="${items.length}">\n`;
      items.forEach(v => {
        body += `    <vulnerability>\n`;
        body += `      <ip>${escXml(v.ip)}</ip>\n`;
        body += `      <port>${v.port}</port>\n`;
        body += `      <service>${escXml(v.service)}</service>\n`;
        body += `      <version>${escXml(v.version)}</version>\n`;
        body += `      <cve>${escXml(v.cve)}</cve>\n`;
        body += `      <cvssScore>${v.score}</cvssScore>\n`;
        body += `      <severity>${escXml(v.severity)}</severity>\n`;
        body += `      <description>${escXml(v.desc)}</description>\n`;
        body += `      <reference>${escXml(v.link)}</reference>\n`;
        body += `    </vulnerability>\n`;
      });
      body += `  </scan>\n`;
      break;
    }
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<blackreconReport generator="BlackRecon" version="1.0" generatedAt="${now}">\n`;
  xml += `  <target>${escXml(domain)}</target>\n`;
  xml += body;
  xml += `</blackreconReport>\n`;
  return xml;
}

function viewReportXml(moduleId) {
  const xml = generateReportXml(moduleId);
  const modal = document.getElementById('xmlReportModal');
  const title = document.getElementById('xmlModalTitle');
  const content = document.getElementById('xmlModalContent');
  const dlBtn = document.getElementById('xmlModalDownloadBtn');

  const names = {
    subdomains: 'Subdomain Scan',
    ports: 'Port Scan',
    services: 'Service Version Scan',
    techstack: 'Tech Stack Detection',
    rdp: 'RDP Exposure Scan',
    admin: 'Admin Panel Scan',
    outdated: 'Outdated Software Scan'
  };

  title.textContent = (names[moduleId] || 'Scan') + ' — XML Report';
  content.textContent = xml;
  dlBtn.onclick = () => downloadReportXml(moduleId);
  modal.style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function closeXmlModal() {
  const modal = document.getElementById('xmlReportModal');
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = '';
}

function downloadReportXml(moduleId) {
  const xml = generateReportXml(moduleId);
  const domain = (typeof scanResults !== 'undefined' && scanResults.domain) ? scanResults.domain : 'unknown';
  const filename = `blackrecon_${moduleId}_${domain.replace(/[^a-z0-9]/gi,'_')}.xml`;
  const blob = new Blob([xml], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${filename}`, 'success');
}

const style = document.createElement('style');
style.textContent = `.scan-type-btn.active-type{background:rgba(14,165,233,.12)!important;border-color:#0ea5e9!important;color:#38bdf8!important;}`;
document.head.appendChild(style);

let networkAnimFrame = null;
function initNetworkCanvas() {
  const canvas = document.getElementById('networkCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const nodes = [];
  const numNodes = Math.min(Math.floor(window.innerWidth / 15), 70);
  for (let i = 0; i < numNodes; i++) {
    nodes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.5 + 0.8,
      isRisk: Math.random() > 0.93,
      pulsePhase: Math.random() * Math.PI * 2
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isLightMod = document.body.classList.contains('light-theme');
    
    for (let i = 0; i < nodes.length; i++) {
      const p1 = nodes[i];
      p1.x += p1.vx;
      p1.y += p1.vy;
      p1.pulsePhase += 0.04;
      
      if (p1.x < 0 || p1.x > canvas.width) p1.vx *= -1;
      if (p1.y < 0 || p1.y > canvas.height) p1.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const p2 = nodes[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist < 130) {
          ctx.beginPath();
          const baseOp = 0.15 - dist/130 * 0.15;
          ctx.strokeStyle = isLightMod ? `rgba(14, 165, 233, ${baseOp})` : `rgba(0, 240, 255, ${baseOp})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    for (const p of nodes) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.shadowBlur = 8;
      
      if (p.isRisk) {
        const alpha = Math.sin(p.pulsePhase) * 0.3 + 0.5;
        ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
        ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
      } else {
        ctx.fillStyle = isLightMod ? 'rgba(14, 165, 233, 0.7)' : 'rgba(0, 240, 255, 0.6)';
        ctx.shadowColor = isLightMod ? 'rgba(14, 165, 233, 0.5)' : 'rgba(0, 240, 255, 0.5)';
      }
      ctx.fill();
    }
    
    if (document.getElementById('networkCanvas')) {
      networkAnimFrame = requestAnimationFrame(draw);
    }
  }
  
  if (networkAnimFrame) cancelAnimationFrame(networkAnimFrame);
  draw();
}
