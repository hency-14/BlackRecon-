const express = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

app.post('/api/scan/subdomains', (req, res) => {
  const { domain } = req.body;

  if (!domain || !domain.trim()) {
    return res.status(400).json({ success: false, message: 'Domain is required' });
  }

  const cleanDomain = domain.trim();

  if (!/^[a-zA-Z0-9][a-zA-Z0-9._\-]*\.[a-zA-Z]{2,}$/.test(cleanDomain)) {
    return res.status(400).json({ success: false, message: 'Invalid domain name' });
  }

  console.log(`\n🔍 Starting scan for: ${cleanDomain}`);
  console.log(`   Step 1: Running subfinder...`);

  const subfinder = spawn('subfinder', ['-d', cleanDomain, '-silent']);
  let subfinderOutput = '';

  subfinder.stdout.on('data', (data) => { subfinderOutput += data.toString(); });
  subfinder.stderr.on('data', () => {});

  subfinder.on('error', (err) => {
    console.error('❌ subfinder failed:', err.message);
    return res.status(500).json({ success: false, message: 'subfinder not found. Make sure it is installed.' });
  });

  subfinder.on('close', () => {
    const allSubdomains = subfinderOutput.trim().split('\n').filter(s => s.trim());

    if (allSubdomains.length === 0) {
      console.log('   ⚠️  No subdomains found');
      return res.json({
        success: true, domain: cleanDomain, results: [],
        totalFound: 0, liveCount: 0, deadCount: 0,
        scannedAt: new Date().toISOString()
      });
    }

    console.log(`   ✅ subfinder found ${allSubdomains.length} subdomains`);

    const tmpFile = path.join(os.tmpdir(), `blackrecon_${Date.now()}.txt`);
    fs.writeFileSync(tmpFile, allSubdomains.join('\n'));

    const cmd = `cat ${tmpFile} | /home/kali/go/bin/httpx -silent -status-code -title -follow-redirects`;
    console.log(`   Step 2: ${cmd}`);

    const httpxProc = spawn('sh', ['-c', cmd]);
    let httpxOutput = '';
    let httpxError = '';

    httpxProc.stdout.on('data', (data) => { httpxOutput += data.toString(); });
    httpxProc.stderr.on('data', (data) => { httpxError += data.toString(); });

    httpxProc.on('error', (err) => {
      console.error('❌ httpx failed:', err.message);
      try { fs.unlinkSync(tmpFile); } catch(e) {}
      return res.status(500).json({ success: false, message: 'httpx not found. Make sure it is installed.' });
    });

    httpxProc.on('close', () => {
      try { fs.unlinkSync(tmpFile); } catch(e) {}

      const lines = httpxOutput.trim().split('\n').filter(l => l.trim());
      console.log(`   📊 httpx returned ${lines.length} live results`);

      lines.slice(0, 3).forEach(l => console.log(`   📋 ${l}`));

      const liveSet = {};

      for (const line of lines) {
        const ansiRegex = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-m]/g;
        const cleanLine = line.replace(ansiRegex, '').trim();
        
        const urlMatch = cleanLine.match(/^(\S+)/);
        if (!urlMatch) continue;

        const url = urlMatch[1];
        const brackets = cleanLine.match(/\[([^\]]*)\]/g) || [];
        
        const statusCodePart = brackets[0] ? brackets[0].slice(1, -1) : "";
        const statusCode = parseInt(statusCodePart, 10) || 0;
        
        const title = brackets[1] ? brackets[1].slice(1, -1) : "";
        
        const techPart = brackets[2] ? brackets[2].slice(1, -1) : "";
        const tech = techPart ? techPart.split(',').map(t => t.trim()).filter(Boolean) : [];

        let hostname = '';
        try {
          hostname = new URL(url).hostname;
        } catch(e) {
          hostname = url.replace(/^https?:\/\//, '').replace(/[:/].*$/, '');
        }

        if (hostname) {
          liveSet[hostname.toLowerCase()] = {
            subdomain: hostname.toLowerCase(),
            url: url,
            statusCode: statusCode,
            title: title,
            webServer: '',
            tech: tech,
            ip: '',
            status: 'Live'
          };
        }
      }

      console.log(`   📊 Parsed ${Object.keys(liveSet).length} unique live hosts`);

      const results = [];
      for (const sub of allSubdomains) {
        const cleaned = sub.trim().toLowerCase();
        if (liveSet[cleaned]) {
          results.push(liveSet[cleaned]);
        } else {
          results.push({
            subdomain: cleaned,
            url: '',
            statusCode: 0,
            title: '',
            webServer: '',
            tech: [],
            ip: '',
            status: 'Dead'
          });
        }
      }

      results.sort((a, b) => {
        if (a.status === 'Live' && b.status !== 'Live') return -1;
        if (a.status !== 'Live' && b.status === 'Live') return 1;
        return a.subdomain.localeCompare(b.subdomain);
      });

      const liveCount = Object.keys(liveSet).length;
      const deadCount = results.length - liveCount;

      console.log(`   ✅ Done: ${liveCount} live, ${deadCount} dead, ${results.length} total\n`);

      res.json({
        success: true,
        domain: cleanDomain,
        results,
        totalFound: results.length,
        liveCount,
        deadCount,
        scannedAt: new Date().toISOString()
      });
    });
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 BlackRecon running at http://localhost:${PORT}`);
  console.log(`📁 Serving static files from /frontend`);
  console.log(`🔧 Scan command: subfinder -d <domain> -silent | /home/kali/go/bin/httpx -silent -status-code -title -follow-redirects\n`);
});
