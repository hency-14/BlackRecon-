const IC = {
  shield: '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  search: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  bell: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  menu: '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  x: '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  arrow: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
  eye: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  zap: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  download: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
  logout: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  chevDown: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  chevRight: '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
};
const NAV_ICONS = {
  dashboard:'📊',newscan:'🔍',subdomains:'🌐',ports:'🔌',services:'⚙️',techstack:'🛠️',exposures:'⚠️',reports:'📄',profile:'👤'
};

function renderLanding(){
  const features = [
    {icon:'🌐',t:'Asset Discovery',d:'Automatically find all subdomains, IPs, and connected assets across your infrastructure.'},
    {icon:'🔌',t:'Port Scanning',d:'Detect open ports and identify running services with risk classification.'},
    {icon:'🛠️',t:'Tech Stack Detection',d:'Detect frameworks, languages, servers and technologies using Wappalyzer.'},
    {icon:'⚠️',t:'Exposure Detection',d:'Find exposed admin panels, open RDP, and public databases.'},
    {icon:'⚡',t:'Tech Detection',d:'Identify frameworks, languages, servers, and databases used on targets.'},
    {icon:'📄',t:'Smart Reports',d:'Generate comprehensive reports with risk scores and recommendations.'},
  ];
  const steps = [
    {n:'01',t:'Enter Target',d:'Provide a domain or IP range'},
    {n:'02',t:'Select Modules',d:'Choose which checks to run'},
    {n:'03',t:'Start Scan',d:'Launch automated discovery'},
    {n:'04',t:'View Results',d:'Explore interactive dashboard'},
    {n:'05',t:'Take Action',d:'Follow fix recommendations'},
  ];
  return `<div class="landing">
    <canvas id="networkCanvas" style="position:absolute;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none;"></canvas>
    <div style="position:absolute;inset:0;background:rgba(2,6,23,0.55);z-index:2;pointer-events:none;"></div>
    <div class="bg-glow g1"></div><div class="bg-glow g2"></div><div class="bg-grid"></div>
    <nav class="landing-nav">
      <a href="#" class="nav-logo"><div class="logo-sq">${IC.shield}</div><span class="gradient-text" style="font-size:1.2rem;font-weight:800">BlackRecon</span></a>
      <div style="display:flex;gap:10px"><a href="#login" class="btn btn-outline btn-sm">Log In</a><a href="#signup" class="btn btn-primary btn-sm">Sign Up</a></div>
    </nav>
    <section class="hero">
      <div class="pill">${IC.zap} AI-Powered Security Intelligence</div>
      <h1>All Security Tools<span class="line2 gradient-text">in One Dashboard</span></h1>
      <p class="hero-sub">Scan your domain, discover assets, detect risks — all in one place. Automated network reconnaissance for modern security teams.</p>
      <div class="hero-btns">
        <a href="#signup" class="btn btn-primary btn-lg">Get Started ${IC.arrow}</a>
      </div>
      <div class="hero-stats">
        <div class="hs"><div class="hs-val">10k+</div><div class="hs-label">Assets Scanned</div></div>
        <div class="hs"><div class="hs-val">99.9%</div><div class="hs-label">Uptime</div></div>
        <div class="hs"><div class="hs-val">&lt; 30s</div><div class="hs-label">Scan Speed</div></div>
      </div>
    </section>
    <div class="preview-wrap"><div class="preview-frame glass neon-border"><div class="preview-inner">
      <div class="preview-grid-bg"></div>
      <div class="preview-content">
        <div class="preview-sidebar">
          ${['Dashboard','Scan Results','Exposures','Reports'].map((s,i)=>`<div class="ps-item ${i===0?'active':''}"><div class="ps-dot"></div>${s}</div>`).join('')}
        </div>
        <div class="preview-cards">
          <div class="pc"><div class="pc-label">Total Assets</div><div class="pc-value" style="color:#22d3ee">247</div></div>
          <div class="pc"><div class="pc-label">Subdomains</div><div class="pc-value" style="color:#3b82f6">38</div></div>
          <div class="pc"><div class="pc-label">Open Ports</div><div class="pc-value" style="color:#f59e0b">156</div></div>
          <div class="pc"><div class="pc-label">High Risk</div><div class="pc-value" style="color:#ef4444">12</div></div>
        </div>
      </div>
    </div></div></div>
    <section class="landing-section">
      <div class="section-header"><h2>Powerful Security Features</h2><p>Everything you need to discover, assess, and secure your network infrastructure.</p></div>
      <div class="features-grid">${features.map(f=>`<div class="feature-card glass animate-fade"><div class="fc-icon">${f.icon}</div><h3>${f.t}</h3><p>${f.d}</p></div>`).join('')}</div>
    </section>
    <section class="landing-section">
      <div class="section-header"><h2>How It Works</h2><p>Five simple steps from target to actionable security insights.</p></div>
      <div class="workflow-grid">${steps.map((s,i)=>`<div class="workflow-step glass animate-fade delay-${i+1}"><div class="step-num gradient-text">${s.n}</div><h3>${s.t}</h3><p>${s.d}</p>${i<4?'<div class="arr">›</div>':''}</div>`).join('')}</div>
    </section>
    <section class="landing-section"><div class="cta-box glass neon-border"><h2>Ready to Secure Your Network?</h2><p>Start discovering vulnerabilities and protecting your assets in minutes.</p><a href="#signup" class="btn btn-primary btn-lg">Start Free Scan ${IC.arrow}</a></div></section>
    <footer class="landing-footer"><div class="footer-inner">
      <div class="footer-logo"><div class="logo-sq-sm">${IC.shield}</div><span class="gradient-text" style="font-size:.85rem;font-weight:700">BlackRecon</span></div>
      <div class="footer-links"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Contact</a></div>
      <div class="copy">© 2026 BlackRecon. All rights reserved.</div>
    </div></footer>
  </div>`;
}

function renderLogin(){
  return `<div class="auth-page"><div class="bg-glow g1"></div><div class="bg-glow g2"></div>
    <div class="auth-card"><div class="auth-logo"><div class="logo-sq">${IC.shield}</div><span class="gradient-text" style="font-size:1.4rem;font-weight:800">BlackRecon</span></div>
    <div class="auth-form glass neon-border">
      <div class="auth-heading"><h2>Welcome Back</h2><p>Sign in to your security dashboard</p></div>
      <div id="loginError" style="display:none;padding:10px 14px;border-radius:10px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);color:#f87171;font-size:.85rem;margin-bottom:16px"></div>
      <form id="loginForm">
        <div class="form-group"><label>Email</label><div class="input-wrap"><span class="input-icon">✉</span><input type="email" class="input" placeholder="you@example.com" required></div></div>
        <div class="form-group"><label>Password</label><div class="input-wrap"><span class="input-icon">🔑</span><input type="password" class="input" placeholder="••••••••" required></div></div>
        <div class="form-row"><label><input type="checkbox"> Remember me</label><a href="#">Forgot password?</a></div>
        <button type="submit" class="btn btn-primary" style="width:100%;padding:12px" id="loginBtn">Sign In ${IC.arrow}</button>
      </form>
      <div class="auth-footer">Don't have an account? <a href="#signup">Create one</a></div>
    </div></div>
  </div>`;
}

function renderSignup(){
  return `<div class="auth-page"><div class="bg-glow g1"></div><div class="bg-glow g2"></div>
    <div class="auth-card"><div class="auth-logo"><div class="logo-sq">${IC.shield}</div><span class="gradient-text" style="font-size:1.4rem;font-weight:800">BlackRecon</span></div>
    <div class="auth-form glass neon-border">
      <div class="auth-heading"><h2>Create Account</h2><p>Join BlackRecon for free</p></div>
      <div id="signupError" style="display:none;padding:10px 14px;border-radius:10px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);color:#f87171;font-size:.85rem;margin-bottom:16px"></div>
      <form id="signupForm">
        <div class="form-group"><label>Full Name</label><div class="input-wrap"><span class="input-icon">👤</span><input type="text" class="input" placeholder="Your full name" required style="padding-left:40px"></div></div>
        <div class="form-group"><label>Email</label><div class="input-wrap"><span class="input-icon">✉</span><input type="email" class="input" placeholder="you@example.com" required style="padding-left:40px"></div></div>
        <div class="form-group"><label>Password</label><div class="input-wrap"><span class="input-icon">🔑</span><input type="password" class="input" placeholder="Min. 6 characters" required style="padding-left:40px"></div></div>
        <div class="form-group"><label>Confirm Password</label><div class="input-wrap"><span class="input-icon">🔑</span><input type="password" class="input" placeholder="Confirm password" required style="padding-left:40px"></div></div>
        <button type="submit" class="btn btn-primary" style="width:100%;padding:12px" id="signupBtn">Create Account ${IC.arrow}</button>
      </form>
      <div class="auth-footer">Already have an account? <a href="#login">Sign in</a></div>
    </div></div>
  </div>`;
}

function dashboardShell(pageKey, content){
  const items = [
    {key:'dashboard',label:'Dashboard',icon:NAV_ICONS.dashboard},
    {key:'newscan',label:'New Scan',icon:NAV_ICONS.newscan},
    {key:'subdomains',label:'Subdomains',icon:NAV_ICONS.subdomains},
    {key:'ports',label:'Open Ports',icon:NAV_ICONS.ports},
    {key:'services',label:'Services',icon:NAV_ICONS.services},
    {key:'techstack',label:'Tech Stack',icon:NAV_ICONS.techstack},
    {key:'exposures',label:'Exposures',icon:NAV_ICONS.exposures},
    {key:'reports',label:'Reports',icon:NAV_ICONS.reports},
    {key:'profile',label:'Profile',icon:NAV_ICONS.profile},
  ];
  return `
  <button class="mobile-menu-btn" id="mobileMenuBtn">${IC.menu}</button>
  <div class="sidebar-overlay" id="sidebarOverlay"></div>
  <aside class="sidebar" id="sidebar">
    <div class="logo-area"><div class="logo-icon">${IC.shield}</div><div class="logo-text"><div class="gradient-text" style="font-weight:800;font-size:.95rem">BlackRecon</div><div style="font-size:.6rem;color:#475569">Security Dashboard</div></div></div>
    <nav>${items.map(i=>`<a href="#${i.key}" class="nav-item ${pageKey===i.key?'active':''}"><span class="nav-icon">${i.icon}</span><span>${i.label}</span></a>`).join('')}</nav>
    <div class="sidebar-footer"><a href="#" class="nav-item" onclick="event.preventDefault();doLogout()"><span class="nav-icon">${IC.logout}</span><span>Sign Out</span></a></div>
  </aside>
  <div class="main-area">
    <header class="topbar">
      <div style="width:36px" class="mobile-spacer"></div>
      <div class="search-box"><span class="search-icon">${IC.search}</span><input type="text" placeholder="Search assets, domains, IPs..."></div>
      <div class="topbar-right">
        <button class="notif-btn" id="themeToggleBtn" title="Toggle Theme" onclick="toggleTheme()">${document.body.classList.contains('light-theme') ? '🌙' : '☀️'}</button>
        <button class="notif-btn">${IC.bell}<span class="notif-dot"></span></button>
        <div class="user-chip">
          <div class="avatar">${(typeof currentUser !== 'undefined' && currentUser && currentUser.name) ? currentUser.name.charAt(0).toUpperCase() : 'A'}</div>
          <div class="user-info"><p>${(typeof currentUser !== 'undefined' && currentUser && currentUser.name) ? currentUser.name : 'Alex Johnson'}</p><small>${(typeof currentUser !== 'undefined' && currentUser && currentUser.role) ? currentUser.role : 'Security Analyst'}</small></div>
          ${IC.chevDown}
        </div>
      </div>
    </header>
    <div class="page-content">${content}</div>
  </div>`;
}

function renderDashboard(){
  const hasData = scanResults && (scanResults.results || scanResults.ports || scanResults.services || scanResults.techstack || scanResults.rdp || scanResults.admin || scanResults.outdated);

  if (!hasData) {
    return dashboardShell('dashboard', `
      <h1 class="page-title">Dashboard Overview</h1>
      <p class="page-subtitle">Real-time summary of your network security posture</p>
      <div class="glass" style="padding:60px 40px;text-align:center;color:#94a3b8;margin-top:20px;">
        <div style="font-size:3.5rem;margin-bottom:20px;opacity:0.8;color:#475569">📊</div>
        <h3 style="font-size:1.3rem;color:#e2e8f0;margin-bottom:10px">Dashboard Data Not Available</h3>
        <p style="max-width:400px;margin:0 auto;line-height:1.6">You haven't run any scans yet. Data is not available. Please head over to the New Scan page to populate the dashboard.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  const assetsCount = scanResults.results ? scanResults.totalFound : 'N/A';
  const liveCount = scanResults.results ? scanResults.liveCount : 'N/A';
  const portsCount = scanResults.ports ? scanResults.ports.length : 'N/A';
  
  let exposuresCount = 0;
  if (scanResults.rdp) exposuresCount += scanResults.rdp.length;
  if (scanResults.admin) exposuresCount += scanResults.admin.length;
  if (scanResults.outdated) exposuresCount += scanResults.outdated.length;
  
  const risks = [
    { name: 'High Risk (Exposures)', value: exposuresCount > 0 ? exposuresCount : 0, color: '#ef4444' },
    { name: 'Low Risk (Open Ports)', value: portsCount !== 'N/A' ? portsCount : 0, color: '#10b981' }
  ].filter(r => r.value > 0);
  
  if (risks.length === 0) risks.push({name: 'Safe', value: 1, color: '#334155'});

  const total = risks.reduce((s,d)=>s+d.value,0);
  let cumAngle = 0;
  const pieSlices = risks.map(d => {
    const angle = (d.value/total)*360;
    const start = cumAngle;
    cumAngle += angle;
    return {color:d.color, start, angle, name:d.name, value:d.value};
  });
  const pieGradient = pieSlices.map(s=>`${s.color} ${s.start}deg ${s.start+s.angle}deg`).join(',');

  return dashboardShell('dashboard', `
    <h1 class="page-title">Dashboard Overview</h1>
    <p class="page-subtitle">Real-time summary of your network security posture for <strong>${scanResults.domain}</strong></p>
    <div class="cards-row cols-4">
      <div class="stat-card glass animate-fade"><div class="bar" style="background:#22d3ee"></div><div class="sc-top"><div class="sc-info"><p class="sc-label">Total Assets</p><p class="sc-val">${assetsCount}</p></div><div class="icon-box" style="color:#22d3ee">📊</div></div><div class="sc-bottom"><p class="sc-trend trend-up">Discovered Assets</p></div></div>
      <div class="stat-card glass animate-fade delay-1"><div class="bar" style="background:#3b82f6"></div><div class="sc-top"><div class="sc-info"><p class="sc-label">Live Hosts</p><p class="sc-val">${liveCount}</p></div><div class="icon-box" style="color:#3b82f6">🌐</div></div><div class="sc-bottom"><p class="sc-trend trend-up">Active Subdomains</p></div></div>
      <div class="stat-card glass animate-fade delay-2"><div class="bar" style="background:#f59e0b"></div><div class="sc-top"><div class="sc-info"><p class="sc-label">Open Ports</p><p class="sc-val">${portsCount}</p></div><div class="icon-box" style="color:#f59e0b">🔌</div></div><div class="sc-bottom"><p class="sc-trend trend-warn">Exposed Services</p></div></div>
      <div class="stat-card glass animate-fade delay-3"><div class="bar" style="background:#ef4444"></div><div class="sc-top"><div class="sc-info"><p class="sc-label">Exposures</p><p class="sc-val">${exposuresCount}</p></div><div class="icon-box" style="color:#ef4444">⚠️</div></div><div class="sc-bottom"><p class="sc-trend trend-down">Security Risks</p></div></div>
    </div>
    <div class="two-col">
      <div class="glass" style="padding:24px">
        <h3 class="risk-section" style="margin-bottom:18px;font-size:.95rem;font-weight:700;color:#fff">Risk Distribution</h3>
        <div style="display:flex;align-items:center;gap:32px;flex-wrap:wrap;justify-content:center">
          <div style="width:170px;height:170px;border-radius:50%;background:conic-gradient(${pieGradient});position:relative;box-shadow:0 0 30px rgba(0,0,0,.3)">
            <div style="position:absolute;inset:30px;border-radius:50%;background:#0f172a;display:flex;align-items:center;justify-content:center;flex-direction:column">
              <span style="font-size:1.5rem;font-weight:800;color:#fff">${total}</span>
              <span style="font-size:.65rem;color:#64748b">Total Findings</span>
            </div>
          </div>
          <div class="pie-legend" style="flex-direction:column;align-items:flex-start">
            ${risks.map(d=>`<div class="pl-item"><div class="pl-dot" style="background:${d.color}"></div>${d.name}: ${d.value}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="glass" style="padding:24px">
        <h3 style="font-size:.95rem;font-weight:700;color:#fff;margin-bottom:14px">Recent Target</h3>
        <div class="recent-scan-item">
          <div><div class="rs-domain">${scanResults.domain || 'N/A'}</div><div class="rs-meta">Latest Scan</div></div>
          <div class="rs-right">${badge('Completed')}<div class="risk-bar" style="margin-top:6px"><div class="rb-fill"><div class="rb-inner" style="width:100%;background:#0ea5e9"></div></div></div></div>
        </div>
      </div>
    </div>
  `);
}

function renderNewScan(){
  return dashboardShell('newscan', `
    <h1 class="page-title">New Scan</h1>
    <p class="page-subtitle">Enter a target and choose which security modules to run</p>
    <div class="glass" style="padding:28px;margin-bottom:24px">
      <label style="font-size:.78rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;display:block;margin-bottom:8px">Target Domain or IP Range</label>
      <input type="text" class="input" placeholder="e.g. example.com or 192.168.1.0/24" id="scanTarget" style="max-width:500px;margin-bottom:18px">
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-outline btn-sm scan-type-btn active-type" data-type="scan" style="cursor:default">🚀 Scan</button>
      </div>
    </div>
    <h3 style="font-size:.88rem;font-weight:600;color:#fff;margin-bottom:4px">Select Modules</h3>
    <p style="font-size:.78rem;color:#64748b;margin-bottom:12px">Choose which security checks to include in your scan</p>
    <div class="module-grid" id="moduleGrid">
      ${MOCK.scanModules.map(m=>`<div class="module-card selected" data-id="${m.id}" onclick="toggleModule(this)">
        <div class="check">✓</div>
        <div class="mod-icon">${m.icon}</div>
        <div class="mod-info"><h4>${m.name}</h4><p>${m.desc}</p></div>
      </div>`).join('')}
    </div>
    <div style="margin-top:24px"><button class="btn btn-primary btn-lg" id="startScanBtn" onclick="startScan()">🚀 Start Scan</button></div>
    <div id="scanLoading" style="display:none" class="scan-loading">
      <div class="spinner"></div>
      <p id="scanStatus">Initializing scan...</p>
      <div class="scan-bar"><div class="scan-fill"></div></div>
    </div>
  `);
}

function statusCodeBadge(code) {
  if (!code) return '<span class="badge badge-red">—</span>';
  if (code >= 200 && code < 300) return `<span class="badge badge-green">${code}</span>`;
  if (code >= 300 && code < 400) return `<span class="badge badge-blue">${code}</span>`;
  if (code >= 400 && code < 500) return `<span class="badge badge-yellow">${code}</span>`;
  return `<span class="badge badge-red">${code}</span>`;
}

function renderSubdomains(){
  const hasLiveData = typeof scanResults !== 'undefined' && scanResults.results && scanResults.results.length > 0;

  let tableRows = '';
  let statsRow = '';
  let domainLabel = '';

  if (hasLiveData) {
    const total = scanResults.totalFound || scanResults.results.length;
    const live = scanResults.liveCount || scanResults.results.filter(r => r.status === 'Live').length;
    const dead = scanResults.deadCount || scanResults.results.filter(r => r.status === 'Dead').length;

    statsRow = `
      <div class="cards-row cols-3" style="margin-bottom:20px;grid-template-columns:repeat(3,1fr)">
        <div class="stat-card glass animate-fade" style="padding:18px 22px">
          <div class="bar" style="background:#22d3ee"></div>
          <div class="sc-top"><div class="sc-info"><p class="sc-label">Total Found</p><p class="sc-val">${total}</p></div><div class="icon-box" style="color:#22d3ee;font-size:1.4rem">🌐</div></div>
        </div>
        <div class="stat-card glass animate-fade delay-1" style="padding:18px 22px">
          <div class="bar" style="background:#10b981"></div>
          <div class="sc-top"><div class="sc-info"><p class="sc-label">Live</p><p class="sc-val" style="color:#10b981">${live}</p></div><div class="icon-box" style="color:#10b981;font-size:1.4rem">✅</div></div>
        </div>
        <div class="stat-card glass animate-fade delay-2" style="padding:18px 22px">
          <div class="bar" style="background:#ef4444"></div>
          <div class="sc-top"><div class="sc-info"><p class="sc-label">Dead</p><p class="sc-val" style="color:#ef4444">${dead}</p></div><div class="icon-box" style="color:#ef4444;font-size:1.4rem">💀</div></div>
        </div>
      </div>`;

    const scanTime = scanResults.scannedAt ? new Date(scanResults.scannedAt).toLocaleString() : '';
    domainLabel = `<div class="glass" style="padding:14px 20px;margin-bottom:16px;border-left:4px solid #22d3ee;background:rgba(34,211,238,.04)">
      <p style="font-size:.88rem;color:#22d3ee;font-weight:600">🔍 Live Scan Results — ${scanResults.domain}</p>
      <p style="font-size:.82rem;color:#94a3b8;margin-top:4px">${total} subdomains discovered via subfinder + httpx${scanTime ? ' • ' + scanTime : ''}</p>
    </div>`;

    tableRows = scanResults.results.map(r => {
      const techStr = (r.tech && r.tech.length > 0)
        ? r.tech.map(t => `<span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:.7rem;font-weight:600;background:rgba(99,102,241,.12);color:#a5b4fc;margin:1px 2px">${t}</span>`).join('')
        : '<span style="color:#475569;font-size:.8rem">—</span>';

      const urlDisplay = r.url
        ? `<a href="${r.url}" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-size:.8rem;word-break:break-all">${r.url}</a>`
        : '<span style="color:#475569;font-size:.8rem">—</span>';

      const rowBg = r.status === 'Dead' ? 'background:rgba(239,68,68,.03)' : '';

      return `<tr style="${rowBg}">
        <td style="font-weight:600;color:#e2e8f0">${r.subdomain}</td>
        <td>${badge(r.status)}</td>
        <td>${statusCodeBadge(r.statusCode)}</td>
        <td style="font-size:.82rem;color:#cbd5e1;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${(r.title || '').replace(/"/g, '&quot;')}">${r.title || '<span style="color:#475569">—</span>'}</td>
        <td style="font-size:.82rem;color:#94a3b8">${r.webServer || '<span style="color:#475569">—</span>'}</td>
        <td>${techStr}</td>
      </tr>`;
    }).join('');

  } else {
    return dashboardShell('subdomains', `
      <h1 class="page-title">Subdomains</h1>
      <p class="page-subtitle">All discovered subdomains for the target domain</p>
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">Subdomain Scan Not Run</h3>
        <p>No subdomain data is available. Please run a scan with the Subdomains module selected.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  return dashboardShell('subdomains', `
    <h1 class="page-title">Subdomains</h1>
    <p class="page-subtitle">All discovered subdomains for the target domain</p>
    ${statsRow}
    ${domainLabel}
    <div style="margin-bottom:16px"><input type="text" class="input" placeholder="Search subdomains..." style="max-width:340px" id="subSearch" oninput="filterSubdomains()"></div>
    <div class="glass table-wrap" style="padding:4px" id="subdomainTableWrap">
      <table class="data-table" id="subTable">
        <thead><tr><th>Subdomain</th><th>Status</th><th>Code</th><th>Title</th><th>Server</th><th>Technologies</th></tr></thead>
        <tbody id="subTableBody">${tableRows}</tbody>
      </table>
    </div>
  `);
}

function renderPorts(){
  const hasLiveData = typeof scanResults !== 'undefined' && scanResults.ports && scanResults.ports.length > 0;
  
  let tableRows = '';
  let domainLabel = '';

  if (hasLiveData) {
    const total = scanResults.ports.length;
    const scanTime = scanResults.portsScannedAt ? new Date(scanResults.portsScannedAt).toLocaleString() : '';
    
    domainLabel = `<div class="glass" style="padding:14px 20px;margin-bottom:16px;border-left:4px solid #f59e0b;background:rgba(245,158,11,.04)">
      <p style="font-size:.88rem;color:#f59e0b;font-weight:600">🔌 Live Port Scan Results — ${scanResults.domain}</p>
      <p style="font-size:.82rem;color:#94a3b8;margin-top:4px">${total} open ports detected via Nmap (Top 1000 ports)${scanTime ? ' • ' + scanTime : ''}</p>
    </div>`;

    tableRows = scanResults.ports.map(p => `<tr style="${p.risk==='High'?'background:rgba(239,68,68,.04)':''}">
      <td style="font-family:monospace;color:#94a3b8">${p.ip}</td>
      <td style="font-weight:700;color:#e2e8f0">${p.port}</td>
      <td>${p.protocol}</td>
      <td>${badge(p.status)}</td>
      <td>${badge(p.risk)}</td>
      <td style="font-size:.82rem;max-width:260px">${p.desc}</td>
    </tr>`).join('');
  } else {
    return dashboardShell('ports', `
      <h1 class="page-title">Open Ports</h1>
      <p class="page-subtitle">Network ports detected across scanned assets</p>
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">Port Scan Not Run</h3>
        <p>No port data is available. Please run a scan with the Open Ports module selected.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  return dashboardShell('ports', `
    <h1 class="page-title">Open Ports</h1>
    <p class="page-subtitle">Network ports detected across scanned assets</p>
    ${domainLabel}
    <div class="glass table-wrap" style="padding:4px">
      <table class="data-table">
        <thead><tr><th>IP Address</th><th>Port</th><th>Protocol</th><th>Status</th><th>Risk Level</th><th>What it Means</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  `);
}

function renderServices(){
  const hasLiveData = typeof scanResults !== 'undefined' && scanResults.services && scanResults.services.length > 0;
  
  let tableRows = '';
  let domainLabel = '';

  if (hasLiveData) {
    const total = scanResults.services.length;
    const scanTime = scanResults.servicesScannedAt ? new Date(scanResults.servicesScannedAt).toLocaleString() : '';
    
    domainLabel = `<div class="glass" style="padding:14px 20px;margin-bottom:16px;border-left:4px solid #10b981;background:rgba(16,185,129,.04)">
      <p style="font-size:.88rem;color:#10b981;font-weight:600">⚙️ Live Service Scan Results — ${scanResults.domain}</p>
      <p style="font-size:.82rem;color:#94a3b8;margin-top:4px">${total} services detected via Nmap -sV (Service Version detection)${scanTime ? ' • ' + scanTime : ''}</p>
    </div>`;

    tableRows = scanResults.services.map(s => `<tr>
      <td style="font-family:monospace;color:#94a3b8">${s.ip}</td>
      <td style="font-weight:600">${s.port}</td>
      <td style="font-weight:600;color:#e2e8f0">${s.service}</td>
      <td style="font-family:monospace">${s.version}</td>
      <td>${s.outdated?'<span class="badge badge-red">Outdated</span>':'<span class="badge badge-green">Current</span>'}</td>
    </tr>`).join('');
  } else {
    return dashboardShell('services', `
      <h1 class="page-title">Running Services</h1>
      <p class="page-subtitle">Services and software versions detected on your assets</p>
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">Service Scan Not Run</h3>
        <p>No service data is available. Please run a scan with the Running Services module selected.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  return dashboardShell('services', `
    <h1 class="page-title">Running Services</h1>
    <p class="page-subtitle">Services and software versions detected on your assets</p>
    ${domainLabel}
    <div class="glass table-wrap" style="padding:4px">
      <table class="data-table">
        <thead><tr><th>IP Address</th><th>Port</th><th>Service</th><th>Version</th><th>Status</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  `);
}

function renderTechStack(){
  const hasLiveData = typeof scanResults !== 'undefined' && scanResults.techstack && scanResults.techstack.length > 0;

  let content = '';
  let domainLabel = '';

  if (hasLiveData) {
    const tech = scanResults.techstack;
    const total = tech.length;
    const scanTime = scanResults.techstackScannedAt ? new Date(scanResults.techstackScannedAt).toLocaleString() : '';

    domainLabel = `<div class="glass" style="padding:14px 20px;margin-bottom:16px;border-left:4px solid #8b5cf6;background:rgba(139,92,246,.04)">
      <p style="font-size:.88rem;color:#a78bfa;font-weight:600">🛠️ Live Tech Stack Detection — ${scanResults.domain}</p>
      <p style="font-size:.82rem;color:#94a3b8;margin-top:4px">${total} technologies detected via Wappalyzer${scanTime ? ' • ' + scanTime : ''}</p>
    </div>`;

    const catGroups = {};
    tech.forEach(t => {
      const cat = t.category || 'Miscellaneous';
      if (!catGroups[cat]) catGroups[cat] = [];
      catGroups[cat].push(t);
    });

    const sortedCats = Object.keys(catGroups).sort();

    content = sortedCats.map(cat => {
      const items = catGroups[cat];
      return `<div class="tech-category"><h3>${cat} <span style="font-size:.75rem;font-weight:400;color:#64748b">(${items.length})</span></h3>
        <div class="cards-row" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
          ${items.map(t => {
            const versionStr = t.version ? `<div class="tech-version">v${t.version}</div>` : '<div class="tech-version" style="color:#475569">—</div>';
            const foundOnStr = (t.foundOn && t.foundOn.length > 0)
              ? `<div style="font-size:.65rem;color:#64748b;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${t.foundOn.join(', ')}">${t.foundOn.length > 2 ? t.foundOn.slice(0,2).join(', ') + ' +' + (t.foundOn.length - 2) : t.foundOn.join(', ')}</div>`
              : '';
            return `<div class="tech-card glass"><div class="tech-icon">${t.icon || '🔧'}</div><div class="tech-name">${t.name}</div>${versionStr}${foundOnStr}</div>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');

  } else if (scanResults && scanResults.techstackScannedAt) {
    content = `
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <div style="font-size:3.5rem;margin-bottom:20px;opacity:0.8">❌</div>
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">No Technologies Detected</h3>
        <p>The scan completed successfully, but Wappalyzer could not detect any known technologies or frameworks on this target.</p>
      </div>
    `;
  } else {
    return dashboardShell('techstack', `
      <h1 class="page-title">Technology Stack</h1>
      <p class="page-subtitle">Technologies detected on scanned targets via Wappalyzer</p>
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">Tech Stack Scan Not Run</h3>
        <p>Technology data is not available. Please select the "Technology Stack" module in the New Scan page and launch a scan to populate this page.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  return dashboardShell('techstack', `
    <h1 class="page-title">Technology Stack</h1>
    <p class="page-subtitle">Technologies detected on scanned targets via Wappalyzer</p>
    ${domainLabel}
    ${content}
  `);
}

function renderExposures(){
  let liveExposuresHtml = '';
  let hasExposures = false;

  if (scanResults && scanResults.rdp && scanResults.rdp.length > 0) {
    hasExposures = true;
    liveExposuresHtml += scanResults.rdp.map(e => `
      <div class="exposure-card glass sev-high animate-fade" style="border-left-color:#ef4444;background:rgba(239,68,68,.08);">
        <div class="exp-header"><div class="exp-title">⚠️ Open RDP Port Detected (LIVE)</div>${badge('High')}</div>
        <div class="exp-asset">Affected IP: ${e.ip}:${e.port} (${e.service} ${e.version})</div>
        <div class="exp-desc">Remote Desktop Protocol (RDP) is accessible from the internet. Attackers can try to guess passwords and gain full access to this machine.</div>
        <div class="exp-rec"><strong>💡 Recommendation:</strong> Restrict RDP access through a VPN or firewall rules. Enable NLA.</div>
      </div>
    `).join('');
  } 
  
  if (scanResults && scanResults.admin && scanResults.admin.length > 0) {
    hasExposures = true;
    liveExposuresHtml += scanResults.admin.map(e => `
      <div class="exposure-card glass sev-${e.severity.toLowerCase()} animate-fade" style="border-left-color:${e.severity==='High'?'#ef4444':'#f59e0b'};background:${e.severity==='High'?'rgba(239,68,68,.08)':'rgba(245,158,11,.08)'};">
        <div class="exp-header"><div class="exp-title">⚠️ Exposed Admin Panel (LIVE)</div>${badge(e.severity)}</div>
        <div class="exp-asset">Affected URL: <a href="${e.url}" target="_blank" style="text-decoration:underline;color:#60a5fa">${e.url}</a> (HTTP ${e.status})</div>
        <div class="exp-desc">${e.desc}</div>
        <div class="exp-rec"><strong>💡 Recommendation:</strong> Restrict access to administrative interfaces using IP whitelisting or place them behind a secure VPN.</div>
      </div>
    `).join('');
  }

  if (scanResults && scanResults.outdated && scanResults.outdated.length > 0) {
    hasExposures = true;
    liveExposuresHtml += scanResults.outdated.map(e => `
      <div class="exposure-card glass sev-${e.severity.toLowerCase()} animate-fade" style="border-left-color:${e.severity==='Critical'?'#991b1b':e.severity==='High'?'#ef4444':'#f59e0b'};background:${e.severity==='Critical'?'rgba(153,27,27,.08)':e.severity==='High'?'rgba(239,68,68,.08)':'rgba(245,158,11,.08)'};">
        <div class="exp-header"><div class="exp-title">⚠️ Outdated Software Component</div>${badge(e.severity)}</div>
        <div class="exp-asset">Affected: ${e.ip}:${e.port} (${e.service} ${e.version})</div>
        <div class="exp-desc">${e.desc} <br> <a href="${e.link}" target="_blank" style="color:#60a5fa;text-decoration:underline;font-size:0.8rem">🔗 View vulnerability details</a></div>
        <div class="exp-rec"><strong>💡 Recommendation:</strong> Immediately patch the ${e.service} service to the latest stable release.</div>
      </div>
    `).join('');
  }

  const rdpRunClean = scanResults && scanResults.rdp && scanResults.rdp.length === 0;
  const adminRunClean = scanResults && scanResults.admin && scanResults.admin.length === 0;
  const outdatedRunClean = scanResults && scanResults.outdated && scanResults.outdated.length === 0;

  if (!hasExposures && (rdpRunClean || adminRunClean || outdatedRunClean)) {
    liveExposuresHtml = `
      <div class="exposure-card glass sev-low animate-fade" style="border-left-color:#10b981;background:rgba(16,185,129,.05);">
        <div class="exp-header"><div class="exp-title">✅ No Exposures Found (LIVE)</div>${badge('Secure')}</div>
        <div class="exp-asset">Scanned: ${scanResults.domain || 'Target'}</div>
        <div class="exp-desc">All security modules returned clean. No critical outdated software or exposed services were discovered.</div>
      </div>
    `;
  } else if (!hasExposures && !rdpRunClean && !adminRunClean && !outdatedRunClean) {
    return dashboardShell('exposures', `
      <h1 class="page-title">Security Exposures</h1>
      <p class="page-subtitle">Detected vulnerabilities and exposed services</p>
      <div class="glass" style="padding:40px;text-align:center;color:#94a3b8;margin-top:20px">
        <h3 style="font-size:1.2rem;color:#e2e8f0;margin-bottom:8px">No Exposure Data Available</h3>
        <p>Exposure data is not available. Please run an Exposure or Vulnerability scan to populate this page.</p>
      </div>
    `);
  }

  return dashboardShell('exposures', `
    <h1 class="page-title">Security Exposures</h1>
    <p class="page-subtitle">Detected vulnerabilities and exposed services</p>
    <div style="display:grid;gap:16px">
      ${liveExposuresHtml}
    </div>
  `);
}

function renderReports(){
  const sr = (typeof scanResults !== 'undefined') ? scanResults : {};
  
  const completedReports = [];
  
  if (sr.results && sr.results.length > 0) {
    const live = sr.results.filter(r => r.status === 'Live').length;
    const dead = sr.results.filter(r => r.status === 'Dead').length;
    completedReports.push({
      id: 'subdomains',
      name: `Subdomain Scan — ${sr.domain || 'Unknown'}`,
      icon: '🌐',
      date: sr.scannedAt || '',
      items: sr.results.length,
      findings: live,
      label: `${live} live / ${dead} dead`,
      risk: dead > 10 ? 55 : dead > 5 ? 35 : 15
    });
  }
  
  if (sr.ports && sr.ports.length > 0) {
    const highPorts = sr.ports.filter(p => p.risk === 'High').length;
    completedReports.push({
      id: 'ports',
      name: `Port Scan — ${sr.domain || 'Unknown'}`,
      icon: '🔌',
      date: sr.portsScannedAt || '',
      items: sr.ports.length,
      findings: highPorts,
      label: `${highPorts} high-risk`,
      risk: highPorts > 5 ? 80 : highPorts > 2 ? 60 : highPorts > 0 ? 40 : 10
    });
  }
  
  if (sr.services && sr.services.length > 0) {
    const outdCount = sr.services.filter(s => s.outdated).length;
    completedReports.push({
      id: 'services',
      name: `Service Version Scan — ${sr.domain || 'Unknown'}`,
      icon: '⚙️',
      date: sr.servicesScannedAt || '',
      items: sr.services.length,
      findings: outdCount,
      label: `${outdCount} outdated`,
      risk: outdCount > 5 ? 70 : outdCount > 2 ? 50 : outdCount > 0 ? 30 : 10
    });
  }
  
  if (sr.techstack && sr.techstack.length > 0) {
    completedReports.push({
      id: 'techstack',
      name: `Tech Stack Detection — ${sr.domain || 'Unknown'}`,
      icon: '🛠️',
      date: sr.techstackScannedAt || '',
      items: sr.techstack.length,
      findings: 0,
      label: `${sr.techstack.length} technologies`,
      risk: 10
    });
  }
  
  if (sr.rdp && sr.rdp.length >= 0 && sr.rdpScannedAt) {
    completedReports.push({
      id: 'rdp',
      name: `RDP Exposure Scan — ${sr.domain || 'Unknown'}`,
      icon: '🖥️',
      date: sr.rdpScannedAt || '',
      items: sr.rdp.length,
      findings: sr.rdp.length,
      label: `${sr.rdp.length} open RDP`,
      risk: sr.rdp.length > 0 ? 90 : 5
    });
  }
  
  if (sr.admin && sr.admin.length >= 0 && sr.adminScannedAt) {
    completedReports.push({
      id: 'admin',
      name: `Admin Panel Scan — ${sr.domain || 'Unknown'}`,
      icon: '👤',
      date: sr.adminScannedAt || '',
      items: sr.admin.length,
      findings: sr.admin.filter(a => a.severity === 'High').length,
      label: `${sr.admin.length} panels found`,
      risk: sr.admin.length > 3 ? 75 : sr.admin.length > 0 ? 50 : 5
    });
  }
  
  if (sr.outdated && sr.outdated.length >= 0 && sr.outdatedScannedAt) {
    const crit = sr.outdated.filter(o => o.severity === 'Critical').length;
    const high = sr.outdated.filter(o => o.severity === 'High').length;
    completedReports.push({
      id: 'outdated',
      name: `Outdated Software Scan — ${sr.domain || 'Unknown'}`,
      icon: '📦',
      date: sr.outdatedScannedAt || '',
      items: sr.outdated.length,
      findings: crit + high,
      label: `${sr.outdated.length} vulnerabilities`,
      risk: crit > 0 ? 95 : high > 0 ? 75 : sr.outdated.length > 0 ? 50 : 5
    });
  }
  
  if (completedReports.length === 0) {
    return dashboardShell('reports', `
      <h1 class="page-title">Scan Reports</h1>
      <p class="page-subtitle">History of all completed scans — view and download as XML</p>
      <div class="glass" style="padding:60px 40px;text-align:center;color:#94a3b8;margin-top:20px;">
        <div style="font-size:3.5rem;margin-bottom:20px;opacity:0.8;color:#475569">📄</div>
        <h3 style="font-size:1.3rem;color:#e2e8f0;margin-bottom:10px">No Reports Available</h3>
        <p style="max-width:420px;margin:0 auto;line-height:1.6">You haven't completed any scans yet. Reports are generated automatically after each scan module finishes.</p>
        <button class="btn btn-primary" style="margin-top:24px" onclick="location.hash='#newscan'">Run New Scan</button>
      </div>
    `);
  }

  const tableRows = completedReports.map(r => {
    const dateStr = r.date ? new Date(r.date).toLocaleString() : '—';
    return `<tr>
      <td style="font-weight:600;color:#e2e8f0"><span style="margin-right:6px">${r.icon}</span>${r.name}</td>
      <td style="color:#94a3b8;font-size:.82rem;white-space:nowrap">${dateStr}</td>
      <td>${r.items}</td>
      <td>${r.findings}</td>
      <td><div class="risk-bar"><div class="rb-fill"><div class="rb-inner" style="width:${r.risk}%;background:${riskColor(r.risk)}"></div></div><div class="rb-val" style="color:${riskColor(r.risk)}">${r.risk}</div></div></td>
      <td style="display:flex;gap:6px">
        <button class="btn btn-outline btn-sm" onclick="viewReportXml('${r.id}')">${IC.eye} View</button>
        <button class="btn btn-outline btn-sm" onclick="downloadReportXml('${r.id}')">${IC.download} XML</button>
      </td>
    </tr>`;
  }).join('');

  return dashboardShell('reports', `
    <h1 class="page-title">Scan Reports</h1>
    <p class="page-subtitle">History of all completed scans — view and download as XML</p>
    <div class="glass" style="padding:14px 20px;margin-bottom:16px;border-left:4px solid #6366f1;background:rgba(99,102,241,.04)">
      <p style="font-size:.88rem;color:#a5b4fc;font-weight:600">📄 ${completedReports.length} Completed Scan Report${completedReports.length > 1 ? 's' : ''} — ${sr.domain || 'Unknown'}</p>
      <p style="font-size:.82rem;color:#94a3b8;margin-top:4px">Click <strong>View</strong> to preview the XML report or <strong>XML</strong> to download it.</p>
    </div>
    <div class="glass table-wrap" style="padding:4px">
      <table class="data-table">
        <thead><tr><th>Report Name</th><th>Date</th><th>Items</th><th>Findings</th><th>Risk Score</th><th>Actions</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <div id="xmlReportModal" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);backdrop-filter:blur(6px);overflow:auto;padding:40px 20px">
      <div style="max-width:900px;margin:0 auto;background:#0f172a;border:1px solid rgba(99,102,241,.25);border-radius:16px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,.6)">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:18px 24px;border-bottom:1px solid rgba(255,255,255,.06);background:rgba(99,102,241,.06)">
          <div style="display:flex;align-items:center;gap:10px"><span style="font-size:1.2rem">📋</span><span id="xmlModalTitle" style="font-weight:700;color:#e2e8f0;font-size:.95rem">Report XML</span></div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" id="xmlModalDownloadBtn" style="font-size:.78rem">⬇ Download XML</button>
            <button class="btn btn-outline btn-sm" onclick="closeXmlModal()" style="font-size:.78rem">✕ Close</button>
          </div>
        </div>
        <pre id="xmlModalContent" style="padding:20px 24px;margin:0;overflow:auto;max-height:70vh;font-size:.78rem;line-height:1.7;color:#94a3b8;font-family:'Fira Code',monospace;white-space:pre-wrap;word-break:break-all"></pre>
      </div>
    </div>
  `);
}

function renderProfile(){
  const u = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : MOCK.user;
  const joined = u.joined ? new Date(u.joined).toLocaleDateString() : (u.joinedDate || 'Just now');
  const scansRun = u.scansRun || 0;
  
  return dashboardShell('profile', `
    <h1 class="page-title">Profile Settings</h1>
    <p class="page-subtitle">Manage your account information</p>
    <div class="glass" style="padding:28px;margin-bottom:24px">
      <div class="profile-header">
        <div class="profile-avatar" id="profileAvatar">${(u.name||'A').split(' ').map(n=>n?n[0]:'').join('')}</div>
        <div class="profile-info"><h2 id="profileHeaderName">${u.name||''}</h2><p id="profileHeaderRole">${u.role||''}</p><p style="font-size:.78rem;color:#475569;margin-top:4px">Member since ${joined} • ${scansRun} scans run</p></div>
      </div>
    </div>
    <div class="two-col">
      <div class="glass" style="padding:24px">
        <h3 style="font-size:.95rem;font-weight:700;color:#fff;margin-bottom:18px">Account Information</h3>
        <div class="form-group" style="margin-bottom:16px"><label style="display:block;font-size:.72rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Full Name</label><input type="text" class="input" value="${u.name}" id="profileName"></div>
        <div class="form-group" style="margin-bottom:16px"><label style="display:block;font-size:.72rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Email</label><input type="email" class="input" value="${u.email}" id="profileEmail"></div>
        <button class="btn btn-primary btn-sm">Save Changes</button>
      </div>
      <div class="glass" style="padding:24px">
        <h3 style="font-size:.95rem;font-weight:700;color:#fff;margin-bottom:18px">Change Password</h3>
        <form id="changePasswordForm">
          <div class="form-group" style="margin-bottom:16px"><label style="display:block;font-size:.72rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Current Password</label><input type="password" class="input" placeholder="••••••••" required></div>
          <div class="form-group" style="margin-bottom:16px"><label style="display:block;font-size:.72rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">New Password</label><input type="password" class="input" placeholder="Min. 6 characters" required></div>
          <div class="form-group" style="margin-bottom:16px"><label style="display:block;font-size:.72rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Confirm New Password</label><input type="password" class="input" placeholder="••••••••" required></div>
          <button type="submit" class="btn btn-primary btn-sm">Update Password</button>
        </form>
      </div>
    </div>
    <div style="margin-top:24px"><button class="btn btn-danger" onclick="doLogout()">🚪 Logout</button></div>
  `);
}
