import os
import re
import uuid
import subprocess
import datetime
import requests
import random
import bcrypt
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient

app = FastAPI(title="BlackRecon Backend")

MONGO_URL = "mongodb://localhost:27017"
client = AsyncIOMotorClient(MONGO_URL)
db = client["blackrecon"]
users_collection = db["users"]
scans_collection = db["scans"]

app.mount("/frontend", StaticFiles(directory="frontend"), name="frontend")

class ScanRequest(BaseModel):
    domain: str
    live_subdomains: Optional[List[str]] = []

class OutdatedRequest(BaseModel):
    domain: str
    services: Optional[List[dict]] = []

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ChangePasswordRequest(BaseModel):
    email: str
    current_password: str
    new_password: str

class SaveScanRequest(BaseModel):
    email: str
    domain: str
    scan_data: dict

def parse_vulners_output(output, host, results, port=None, service_name=None, version=None):
    lines = output.split('\n')
    current_port = port
    current_service = service_name
    current_version = version
    
    for line in lines:
        if '/tcp' in line and 'open' in line:
            parts = line.split()
            if not port:
                p_str = parts[0].split('/')[0]
                if p_str.isdigit():
                    current_port = int(p_str)
                if len(parts) >= 3:
                    current_service = parts[2]
                if len(parts) > 3:
                    current_version = " ".join(parts[3:])
                    
        if 'https://vulners.com/' in line:
            cve_match = re.search(r'(CVE-\d{4}-\d+|SSV-\d+|MSF:\S+)', line)
            cve_id = cve_match.group(1) if cve_match else "Vulnerability Found"
            
            score_match = re.search(r'\s+(\d+\.\d+)\s+', line)
            score = float(score_match.group(1)) if score_match else 5.0
            
            link_match = re.search(r'(https://vulners\.com\S+)', line)
            link = link_match.group(1) if link_match else "#"
            
            is_exploit = "*EXPLOIT*" in line
            severity = "High" if score >= 7.0 else "Medium"
            if score >= 9.0:
                severity = "Critical"
                
            service_label = f"{current_service} {current_version}".strip() or "Unknown Service"
            desc = f"Outdated software detected ({service_label}). Identifier: {cve_id} (CVSS: {score})."
            if is_exploit:
                desc += " A known public EXPLOIT exists for this vulnerability!"
            
            is_dup = any(r.get('cve') == cve_id and r.get('port') == current_port for r in results)
            if not is_dup:
                results.append({
                    "ip": host,
                    "port": current_port,
                    "service": current_service,
                    "version": current_version,
                    "cve": cve_id,
                    "score": score,
                    "link": link,
                    "severity": severity,
                    "desc": desc
                })

@app.post("/api/auth/signup")
async def signup(req: SignupRequest):
    name = req.name.strip()
    email = req.email.strip().lower()
    password = req.password

    if not name or not email or not password:
        raise HTTPException(status_code=400, detail="All fields are required")
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    existing = await users_collection.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    user_doc = {
        "name": name,
        "email": email,
        "password": hashed,
        "role": "Security Analyst",
        "createdAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }
    await users_collection.insert_one(user_doc)

    return {
        "success": True,
        "user": {
            "name": user_doc["name"],
            "email": user_doc["email"],
            "role": user_doc["role"],
            "joined": user_doc["createdAt"]
        }
    }

@app.post("/api/auth/login")
async def login(req: LoginRequest):
    email = req.email.strip().lower()
    password = req.password

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not bcrypt.checkpw(password.encode("utf-8"), user["password"].encode("utf-8")):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "success": True,
        "user": {
            "name": user["name"],
            "email": user["email"],
            "role": user.get("role", "Security Analyst"),
            "joined": user.get("createdAt", "")
        }
    }

@app.post("/api/auth/change-password")
async def change_password(req: ChangePasswordRequest):
    email = req.email.strip().lower()
    current_password = req.current_password
    new_password = req.new_password

    if not email or not current_password or not new_password:
        raise HTTPException(status_code=400, detail="All fields are required")
    if len(new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not bcrypt.checkpw(current_password.encode("utf-8"), user["password"].encode("utf-8")):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    new_hashed = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    await users_collection.update_one({"email": email}, {"$set": {"password": new_hashed}})

    return {"success": True, "message": "Password updated successfully"}

@app.post("/api/data/save-scan")
async def save_scan(req: SaveScanRequest):
    email = req.email.strip().lower()
    domain = req.domain.strip().lower()
    scan_data = req.scan_data

    if not email or not domain:
        raise HTTPException(status_code=400, detail="Email and domain are required")

    await scans_collection.update_one(
        {"email": email, "domain": domain},
        {"$set": {"email": email, "domain": domain, "scan_data": scan_data, "updatedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"}},
        upsert=True
    )

    return {"success": True, "message": "Scan data saved to MongoDB"}

@app.get("/api/data/get-scan")
async def get_scan(email: str, domain: str = None):
    email = email.strip().lower()

    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    if domain:
        doc = await scans_collection.find_one({"email": email, "domain": domain.strip().lower()}, {"_id": 0})
        if not doc:
            return {"success": True, "scan_data": None}
        return {"success": True, "scan_data": doc.get("scan_data", {})}
    else:
        cursor = scans_collection.find({"email": email}, {"_id": 0}).sort("updatedAt", -1).limit(1)
        docs = await cursor.to_list(length=1)
        if not docs:
            return {"success": True, "scan_data": None}
        return {"success": True, "scan_data": docs[0].get("scan_data", {})}

@app.get("/api/data/get-all-scans")
async def get_all_scans(email: str):
    email = email.strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    cursor = scans_collection.find({"email": email}, {"_id": 0}).sort("updatedAt", -1)
    docs = await cursor.to_list(length=100)
    return {"success": True, "scans": docs}

@app.get("/")
async def read_index():
    return FileResponse("frontend/index.html")

@app.post("/api/scan/subdomains")
async def scan_subdomains(request: ScanRequest):
    domain = request.domain.strip()
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
    
    if not re.match(r"^[a-zA-Z0-9][a-zA-Z0-9._\-]*\.[a-zA-Z]{2,}$", domain):
        raise HTTPException(status_code=400, detail="Invalid domain name")

    print(f"\n🔍 Starting scan for: {domain}")
    print(f"   Step 1: Running subfinder...")

    try:
        sub_proc = subprocess.run(
            ["subfinder", "-d", domain, "-silent"],
            capture_output=True,
            text=True,
            check=True
        )
        subfinder_output = sub_proc.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(f"❌ subfinder failed: {e}")
        raise HTTPException(status_code=500, detail="subfinder execution failed. Ensure it is installed.")
    except FileNotFoundError:
        print("❌ subfinder not found")
        raise HTTPException(status_code=500, detail="subfinder not found in PATH.")

    all_subdomains = [s.strip() for s in subfinder_output.split("\n") if s.strip()]

    if not all_subdomains:
        print("   ⚠️  No subdomains found")
        return {
            "success": True,
            "domain": domain,
            "results": [],
            "totalFound": 0,
            "liveCount": 0,
            "deadCount": 0,
            "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
        }

    print(f"   ✅ subfinder found {len(all_subdomains)} subdomains")

    tmp_filename = f"blackrecon_{uuid.uuid4().hex}.txt"
    tmp_path = os.path.join("/tmp", tmp_filename)
    
    try:
        with open(tmp_path, "w") as f:
            f.write("\n".join(all_subdomains))

        cmd = f"cat {tmp_path} | /home/kali/go/bin/httpx -silent -status-code -title -follow-redirects"
        print(f"   Step 2: {cmd}")

        httpx_proc = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True
        )
        httpx_output = httpx_proc.stdout.strip()
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

    lines = [l.strip() for l in httpx_output.split("\n") if l.strip()]
    print(f"   📊 httpx returned {len(lines)} live results")

    live_set = {}
    ansi_escape = re.compile(r'\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])')

    for line in lines:
        clean_line = ansi_escape.sub('', line).strip()
        
        parts = clean_line.split()
        if not parts:
            continue
        url = parts[0]
        
        brackets = re.findall(r'\[([^\]]*)\]', clean_line)
        
        status_code = 0
        if len(brackets) > 0:
            try:
                status_code = int(brackets[0])
            except ValueError:
                status_code = 0
        
        title = brackets[1] if len(brackets) > 1 else ""
        tech_part = brackets[2] if len(brackets) > 2 else ""
        tech = [t.strip() for t in tech_part.split(",") if t.strip()] if tech_part else []

        hostname = url.replace("https://", "").replace("http://", "").split("/")[0].split(":")[0].lower()
        
        if hostname:
            live_set[hostname] = {
                "subdomain": hostname,
                "url": url,
                "statusCode": status_code,
                "title": title,
                "webServer": "",
                "tech": tech,
                "ip": "",
                "status": "Live"
            }

    print(f"   📊 Parsed {len(live_set)} unique live hosts")

    results = []
    for sub in all_subdomains:
        cleaned = sub.strip().lower()
        if cleaned in live_set:
            results.append(live_set[cleaned])
        else:
            results.append({
                "subdomain": cleaned,
                "url": "",
                "statusCode": 0,
                "title": "",
                "webServer": "",
                "tech": [],
                "ip": "",
                "status": "Dead"
            })

    results.sort(key=lambda x: (0 if x["status"] == "Live" else 1, x["subdomain"]))

    live_count = len(live_set)
    dead_count = len(results) - live_count

    print(f"   ✅ Done: {live_count} live, {dead_count} dead, {len(results)} total\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "totalFound": len(results),
        "liveCount": live_count,
        "deadCount": dead_count,
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/ports")
async def scan_ports(request: ScanRequest):
    domain = request.domain.strip()
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
    
    print(f"\n🔌 Starting port scan for: {domain}")
    
    try:
        cmd = f"nmap -Pn -oG - {domain}"
        print(f"   Command: {cmd}")
        
        proc = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True
        )
        output = proc.stdout.strip()
    except Exception as e:
        print(f"❌ nmap failed: {e}")
        raise HTTPException(status_code=500, detail="nmap execution failed.")

    results = []
    lines = output.split('\n')
    
    risk_map = {
        '21': 'High', '23': 'High', '3389': 'High', '3306': 'High', 
        '5432': 'High', '1433': 'High', '1521': 'High', '6379': 'High', '27017': 'High',
        '22': 'Medium', '25': 'Medium', '110': 'Medium', '143': 'Medium', 
        '8080': 'Medium', '8443': 'Medium',
        '80': 'Low', '443': 'Low'
    }
    
    desc_map = {
        '21': 'FTP (File Transfer Protocol) - insecure file transfer',
        '22': 'SSH (Secure Shell) - remote administration',
        '23': 'Telnet - insecure remote administration',
        '25': 'SMTP (Simple Mail Transfer Protocol) - email delivery',
        '80': 'HTTP - unencrypted web traffic',
        '443': 'HTTPS - encrypted web traffic',
        '3306': 'MySQL Database - internal database exposure',
        '3389': 'RDP (Remote Desktop Protocol) - remote windows access',
        '8080': 'HTTP Alternate - often used for proxy/dev servers',
    }

    for line in lines:
        if 'Ports:' in line:
            host_match = re.search(r'Host: ([^\s]+)', line)
            ip = host_match.group(1) if host_match else domain
            
            ports_part = line.split('Ports:')[1].strip()
            port_entries = [p.strip() for p in ports_part.split(',') if p.strip()]
            
            for entry in port_entries:
                parts = entry.split('/')
                if len(parts) >= 4:
                    port = parts[0]
                    state = parts[1]
                    proto = parts[2].upper()
                    service = parts[4] if parts[4] else 'unknown'
                    
                    if state.lower() == 'open':
                        risk = risk_map.get(port, 'Info')
                        desc = desc_map.get(port, f"General {service} service detected")
                        
                        results.append({
                            "ip": ip,
                            "port": int(port),
                            "protocol": proto,
                            "status": "Open",
                            "risk": risk,
                            "desc": desc
                        })

    print(f"   ✅ Found {len(results)} open ports\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "totalPorts": len(results),
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/services")
async def scan_services(request: ScanRequest):
    domain = request.domain.strip()
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
    
    print(f"\n⚙️ Starting service version scan for: {domain}")
    
    try:
        cmd = f"nmap -sV -Pn -oG - {domain}"
        print(f"   Command: {cmd}")
        
        proc = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True
        )
        output = proc.stdout.strip()
    except Exception as e:
        print(f"❌ nmap failed: {e}")
        raise HTTPException(status_code=500, detail="nmap execution failed.")

    results = []
    lines = output.split('\n')
    
    for line in lines:
        if 'Ports:' in line:
            host_match = re.search(r'Host: ([^\s]+)', line)
            ip = host_match.group(1) if host_match else domain
            
            ports_part = line.split('Ports:')[1].strip()
            port_entries = [p.strip() for p in ports_part.split(',') if p.strip()]
            
            for entry in port_entries:
                parts = entry.split('/')
                if len(parts) >= 6:
                    port = parts[0]
                    state = parts[1]
                    service = parts[4] if parts[4] else 'unknown'
                    version = parts[6] if parts[6] else 'unknown version'
                    
                    if state.lower() == 'open':
                        results.append({
                            "ip": ip,
                            "port": int(port),
                            "service": service,
                            "version": version,
                            "outdated": "old" in version.lower() or "legacy" in version.lower()
                        })

    print(f"   ✅ Detected {len(results)} services with versions\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "totalServices": len(results),
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/rdp")
async def scan_rdp(request: ScanRequest):
    domain = request.domain.strip()
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
    
    print(f"\n🖥️  Starting RDP exposure scan for: {domain}")
    
    try:
        cmd = f"nmap -Pn -p 3389 -sV -oG - {domain}"
        print(f"   Command: {cmd}")
        
        proc = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True
        )
        output = proc.stdout.strip()
    except Exception as e:
        print(f"❌ nmap rdp scan failed: {e}")
        raise HTTPException(status_code=500, detail="nmap execution failed.")

    results = []
    lines = output.split('\n')
    
    for line in lines:
        if 'Ports:' in line:
            parts = line.split('\t')
            host_info = parts[0].replace('Host: ', '').strip()
            ip = host_info.split(' ')[0]
            
            ports_info = parts[1].replace('Ports: ', '').strip()
            for p in ports_info.split(','):
                p = p.strip()
                if not p:
                    continue
                p_parts = p.split('/')
                if len(p_parts) >= 3:
                    port_num = int(p_parts[0])
                    state = p_parts[1].capitalize()
                    protocol = p_parts[2].upper()
                    service = p_parts[4] if len(p_parts) >= 5 and p_parts[4] else "ms-wbt-server"
                    version = p_parts[6] if len(p_parts) >= 7 and p_parts[6] else ""
                    
                    if state == "Open" and port_num == 3389:
                        results.append({
                            "ip": ip,
                            "port": port_num,
                            "protocol": protocol,
                            "state": state,
                            "service": service,
                            "version": version
                        })

    print(f"   📊 Found {len(results)} open RDP ports.")
    print(f"   ✅ Done: RDP scan complete.\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/outdated")
async def scan_outdated(request: OutdatedRequest):
    domain = request.domain.strip()
    services = request.services

    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")

    print(f"\n📦 Starting Outdated Software scan for: {domain}")

    results = []
    
    if not services:
        print(f"   No services provided. Running fallback fast service scan on top ports...")
        cmd = f"nmap -Pn -sV --script vulners -F {domain}"
        try:
            proc = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            parse_vulners_output(proc.stdout, domain, results)
        except Exception as e:
            print(f"   ❌ Vulners fallback scan failed: {e}")
    else:
        for svc in services:
            ip = svc.get('ip')
            port = svc.get('port')
            service_name = svc.get('service', 'unknown')
            version = svc.get('version', '')
            
            if not ip or not port:
                continue
                
            print(f"   🔍 Checking vulnerabilities for {ip}:{port} ({service_name} {version})...")
            cmd = f"nmap -Pn -sV --script vulners -p {port} {ip}"
            try:
                proc = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                parse_vulners_output(proc.stdout, ip, results, port=port, service_name=service_name, version=version)
            except Exception as e:
                print(f"   ⚠️ Vulners scan failed for {ip}:{port}: {e}")

    results.sort(key=lambda x: x.get('score', 0), reverse=True)

    print(f"   📊 Found {len(results)} vulnerabilities across {len(services) if services else 'all targeted'} services.")
    print(f"   ✅ Done: Outdated software scan complete.\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/admin")
async def scan_admin(request: ScanRequest):
    domain = request.domain.strip()
    live_subs = [s.lower() for s in request.live_subdomains] if request.live_subdomains else []
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
        
    print(f"\n👤 Starting Exposed Admin Panel scan for: {domain}")

    wordlist_file = "/usr/share/wordlists/wfuzz/general/admin-panels.txt"
    created_temp_wordlist = False

    if not os.path.exists(wordlist_file):
        print(f"   ⚠️ Wordlist {wordlist_file} not found. Falling back to default targeted list.")
        wordlist_paths = [
            "admin", "login", "wp-login.php", "wp-admin", "administrator",
            "dashboard", "manager", "phpmyadmin", "cpanel", "webmail", "auth"
        ]
        wordlist_file = f"/tmp/blackrecon_admin_wordlist_{random.randint(1000,9999)}.txt"
        created_temp_wordlist = True
        try:
            with open(wordlist_file, "w") as f:
                for p in wordlist_paths:
                    f.write(p + "\n")
        except Exception as e:
            print(f"❌ Failed to write wordlist: {e}")
            raise HTTPException(status_code=500, detail="Failed to write wordlist to /tmp/")
    else:
        print(f"   ✅ Using configured wordlist: {wordlist_file}")

    urls_to_scan = []
    if live_subs:
        print(f"   Scanning {len(live_subs)} live subdomains...")
        for sub in live_subs:
            urls_to_scan.append(f"https://{sub}")
    else:
        print(f"   No live subdomains provided. Scanning main domain only.")
        urls_to_scan.append(f"https://{domain}")
        urls_to_scan.append(f"http://{domain}")

    results = []
    
    import json
    import urllib3
    urllib3.disable_warnings()

    for url in urls_to_scan:
        print(f"   🔍 Fuzzing: {url}")

        baseline_length = None
        baseline_words = None
        try:
            fake_path = f"blackrecon_nonexistent_{random.randint(100000,999999)}"
            baseline_resp = requests.get(f"{url}/{fake_path}", timeout=10, verify=False, allow_redirects=True)
            baseline_length = len(baseline_resp.text)
            baseline_words = len(baseline_resp.text.split())
            print(f"   📏 Baseline (fake 404) response: status={baseline_resp.status_code}, length={baseline_length}, words={baseline_words}")
        except Exception as e:
            print(f"   ⚠️ Could not fetch baseline for {url}: {e}")

        out_file = f"/tmp/blackrecon_ffuf_{random.randint(10000,99999)}.json"
        cmd = f"ffuf -w {wordlist_file} -u {url}/FUZZ -mc 200,301,302,401,403 -ac -t 20 -o {out_file} -of json 2>/dev/null"
        
        try:
            proc = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=120)
            if os.path.exists(out_file):
                try:
                    with open(out_file, 'r') as f:
                        data = json.load(f)
                    findings = data.get("results", [])
                    print(f"   📋 FFuf returned {len(findings)} raw matches for {url}")

                    for f_res in findings:
                        path_found = f_res.get("input", {}).get("FUZZ", "")
                        status_code = f_res.get("status", 0)
                        resp_length = f_res.get("length", 0)
                        resp_words = f_res.get("words", 0)
                        matched_url = f_res.get("url", f"{url}/{path_found}")

                        if baseline_length is not None:
                            length_diff = abs(resp_length - baseline_length)
                            if length_diff < 50 and status_code not in [301, 302]:
                                print(f"   🚫 Filtered (matches baseline): {path_found} [status={status_code}, len={resp_length}]")
                                continue

                        results.append({
                            "url": matched_url,
                            "path": f"/{path_found}",
                            "status": status_code,
                            "responseLength": resp_length,
                            "severity": "High" if status_code == 200 else "Medium",
                            "desc": "An administrative or login interface is publicly accessible." if status_code == 200 else "An administrative path was detected but is protected (" + str(status_code) + ")."
                        })
                        print(f"   ✅ Valid find: {matched_url} [status={status_code}, len={resp_length}]")

                except json.JSONDecodeError:
                    print(f"   ⚠️ Could not parse ffuf JSON output for {url}")
                finally:
                    try:
                        os.remove(out_file)
                    except:
                        pass
        except subprocess.TimeoutExpired:
            print(f"   ⚠️ FFuf timed out for {url}")
        except Exception as e:
            print(f"   ⚠️ FFuf execution failed for {url}: {e}")

    if created_temp_wordlist:
        try:
            os.remove(wordlist_file)
        except:
            pass

    verified_results = []
    for r in results:
        try:
            verify_resp = requests.get(r["url"], timeout=8, verify=False, allow_redirects=True)
            actual_status = verify_resp.status_code

            if actual_status == 404:
                print(f"   🚫 Verification failed (404): {r['url']}")
                continue

            page_text = verify_resp.text.lower()
            not_found_signals = [
                "page not found", "404 not found", "not found",
                "does not exist", "page doesn't exist", "no longer available",
                "the page you requested", "error 404"
            ]
            is_soft_404 = actual_status == 200 and any(sig in page_text for sig in not_found_signals)
            if is_soft_404 and len(verify_resp.text) < 5000:
                print(f"   🚫 Verification failed (soft 404): {r['url']}")
                continue

            r["status"] = actual_status
            if actual_status == 200:
                r["severity"] = "High"
                r["desc"] = "An administrative or login interface is publicly accessible."
            elif actual_status in [301, 302]:
                r["severity"] = "Medium"
                r["desc"] = f"An administrative path was detected and redirects ({actual_status})."
            elif actual_status in [401, 403]:
                r["severity"] = "Medium"
                r["desc"] = f"An administrative path was detected but is protected ({actual_status})."
            else:
                r["severity"] = "Low"
                r["desc"] = f"An administrative path responded with status {actual_status}."

            verified_results.append(r)
            print(f"   ✅ Verified: {r['url']} [status={actual_status}]")

        except Exception as e:
            print(f"   ⚠️ Could not verify {r['url']}: {e}")

    print(f"   📊 Found {len(verified_results)} verified exposed administrative paths (from {len(results)} raw matches).")
    print(f"   ✅ Done: Admin scan complete.\n")

    return {
        "success": True,
        "domain": domain,
        "results": verified_results,
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.post("/api/scan/techstack")
async def scan_techstack(request: ScanRequest):
    domain = request.domain.strip()
    live_subs = [s.lower() for s in request.live_subdomains] if request.live_subdomains else []
    
    if not domain:
        raise HTTPException(status_code=400, detail="Domain is required")
        
    print(f"\n🛠️  Starting Technology Stack detection for: {domain}")

    urls_to_scan = []
    if live_subs:
        print(f"   Scanning {len(live_subs)} live subdomains...")
        for sub in live_subs:
            urls_to_scan.append(f"https://{sub}")
    else:
        print(f"   No live subdomains provided. Scanning main domain only.")
        urls_to_scan.append(f"https://{domain}")
        urls_to_scan.append(f"http://{domain}")

    try:
        from Wappalyzer import Wappalyzer, WebPage
        wappalyzer = Wappalyzer.latest()
    except ImportError as e:
        print(f"❌ Wappalyzer import failed: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Wappalyzer import failed: {str(e)}. Run: pip install python-Wappalyzer")
    except Exception as e:
        print(f"❌ Wappalyzer init failed: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Wappalyzer init failed: {str(e)}")

    cat_icons = {
        'JavaScript frameworks': '⚛️', 'JavaScript libraries': '📜',
        'Web frameworks': '🏗️', 'Web servers': '🌐', 'Programming languages': '🐍',
        'CMS': '📝', 'Databases': '🗃️', 'Caching': '⚡', 'CDN': '🌍',
        'Analytics': '📊', 'Tag managers': '🏷️', 'Advertising': '📢',
        'Font scripts': '🔤', 'CSS frameworks': '🎨', 'UI frameworks': '🖼️',
        'Security': '🔒', 'SSL/TLS certificate authorities': '🔒',
        'Reverse proxies': '🔄', 'Load balancers': '⚖️',
        'Operating systems': '💻', 'Containers': '📦',
        'PaaS': '☁️', 'IaaS': '☁️', 'Hosting': '🏠',
        'Email': '✉️', 'Marketing automation': '📧',
        'Ecommerce': '🛒', 'Payment processors': '💳',
        'Maps': '🗺️', 'Video players': '🎬',
        'SEO': '🔍', 'Miscellaneous': '🔧',
    }

    all_tech = {}
    scanned_count = 0
    error_count = 0

    import urllib3
    urllib3.disable_warnings()

    for url in urls_to_scan:
        try:
            print(f"   🔍 Analyzing: {url}")
            resp = requests.get(
                url, 
                timeout=20, 
                verify=False,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"},
                allow_redirects=True
            )
            webpage = WebPage(url, html=resp.text, headers=resp.headers)
            detected = wappalyzer.analyze_with_versions_and_categories(webpage)
            scanned_count += 1
            
            for tech_name, info in detected.items():
                versions = info.get('versions', [])
                categories = info.get('categories', [])
                version_str = versions[0] if versions else ''

                primary_cat = categories[0] if categories else 'Miscellaneous'
                icon = cat_icons.get(primary_cat, '🔧')

                hostname = url.replace('https://', '').replace('http://', '').split('/')[0]

                if tech_name not in all_tech:
                    all_tech[tech_name] = {
                        "name": tech_name,
                        "version": version_str,
                        "categories": categories,
                        "category": primary_cat,
                        "icon": icon,
                        "foundOn": [hostname]
                    }
                else:
                    if version_str and not all_tech[tech_name]["version"]:
                        all_tech[tech_name]["version"] = version_str
                    if hostname not in all_tech[tech_name]["foundOn"]:
                        all_tech[tech_name]["foundOn"].append(hostname)

        except Exception as e:
            error_count += 1
            print(f"   ⚠️  Failed to analyze {url}: {e}")
            continue

    results = list(all_tech.values())
    results.sort(key=lambda x: (x["category"], x["name"]))

    print(f"   📊 Detected {len(results)} technologies across {scanned_count} URLs ({error_count} errors)")
    print(f"   ✅ Done: Tech Stack detection complete.\n")

    return {
        "success": True,
        "domain": domain,
        "results": results,
        "totalFound": len(results),
        "scannedUrls": scanned_count,
        "errors": error_count,
        "scannedAt": datetime.datetime.now(datetime.UTC).isoformat() + "Z"
    }

@app.get("/{full_path:path}")
async def catch_all(full_path: str):
    file_path = os.path.join("frontend", full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    return FileResponse("frontend/index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)
