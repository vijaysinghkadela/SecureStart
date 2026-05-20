#!/usr/bin/env python3
# SecureStart — Python Scan Runner
# Invoked by Node.js orchestrator for web/SSL checks
# Usage: python3 scan-runner.py --target example.com --check web-exposure

import json, sys, argparse, ssl, socket, urllib.request, urllib.error
from datetime import datetime

def check_web_exposure(target):
    result = {"check": "web_exposure", "target": target, "timestamp": datetime.utcnow().isoformat(), "findings": []}
    try:
        req = urllib.request.Request(f"https://{target}", method="GET")
        with urllib.request.urlopen(req, timeout=10) as resp:
            headers = dict(resp.headers)
            result["findings"].append({"name": "https_available", "status": "pass", "status_code": resp.status, "final_url": resp.url})
            for hdr, name in [("strict-transport-security","HSTS"),("x-content-type-options","X-Content-Type-Options"),("x-frame-options","X-Frame-Options"),("x-xss-protection","X-XSS-Protection")]:
                result["findings"].append({"name": f"security_header_{hdr}", "status": "pass" if hdr in headers else "warn", "detail": f"{name} is {'set' if hdr in headers else 'missing'}"})
    except urllib.error.URLError as e:
        result["findings"].append({"name": "https_available", "status": "fail", "detail": str(e.reason)})
    return result

def check_ssl(target):
    result = {"check": "ssl_tls", "target": target, "timestamp": datetime.utcnow().isoformat(), "findings": []}
    try:
        ctx = ssl.create_default_context()
        with socket.create_connection((target, 443), timeout=10) as sock:
            with ctx.wrap_socket(sock, server_hostname=target) as ssock:
                cert = ssock.getpeercert()
                result["findings"].append({"name": "ssl_valid", "status": "pass", "subject": dict(x[0] for x in cert.get("subject",[])), "issuer": dict(x[0] for x in cert.get("issuer",[])), "not_after": cert.get("notAfter"), "tls_version": ssock.version()})
    except Exception as e:
        result["findings"].append({"name": "ssl_valid", "status": "fail", "detail": str(e)})
    return result

def main():
    p = argparse.ArgumentParser(description="SecureStart Scan Runner")
    p.add_argument("--target", required=True)
    p.add_argument("--check", required=True, choices=["web-exposure","ssl-tls","all"])
    args = p.parse_args()
    results = []
    if args.check in ("web-exposure","all"): results.append(check_web_exposure(args.target))
    if args.check in ("ssl-tls","all"): results.append(check_ssl(args.target))
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    main()
