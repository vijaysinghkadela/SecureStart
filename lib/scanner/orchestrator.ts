// ============================================================================
// SecureStart — Scanner Orchestrator
// Manages scan jobs and normalizes results into the findings format
// ============================================================================

export interface ScanConfig {
  type: string;
  target: string;
  options?: Record<string, unknown>;
}

export interface NormalizedResult {
  checkName: string;
  status: "pass" | "fail" | "warn" | "error";
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low" | "informational";
  raw: Record<string, unknown>;
}

export class ScannerOrchestrator {
  async runScan(config: ScanConfig): Promise<NormalizedResult[]> {
    switch (config.type) {
      case "web-exposure":
        return this.checkWebExposure(config.target);
      case "ssl-tls":
        return this.checkSSL(config.target);
      case "email-security":
        return this.checkEmailSecurity(config.target);
      case "port-scan":
        return this.checkPorts(config.target);
      default:
        throw new Error(`Unknown scan type: ${config.type}`);
    }
  }

  private async checkWebExposure(url: string): Promise<NormalizedResult[]> {
    const results: NormalizedResult[] = [];

    try {
      const httpsUrl = url.startsWith("http") ? url : `https://${url}`;
      const response = await fetch(httpsUrl, {
        method: "GET",
        redirect: "follow",
      });

      results.push({
        checkName: "https_available",
        status: response.url.startsWith("https") ? "pass" : "fail",
        title: "HTTPS Availability",
        description: response.url.startsWith("https")
          ? "HTTPS is properly configured"
          : "Website does not enforce HTTPS",
        severity: "high",
        raw: { statusCode: response.status, finalUrl: response.url },
      });

      const headers = response.headers;
      const hasHsts = headers.get("strict-transport-security");
      const hasXssProtection = headers.get("x-xss-protection");
      const hasContentType = headers.get("x-content-type-options");
      const hasFrameOptions = headers.get("x-frame-options");

      results.push({
        checkName: "security_headers",
        status: hasHsts ? "pass" : "warn",
        title: "Security Headers",
        description: hasHsts
          ? "HSTS header present"
          : "Missing HSTS header",
        severity: "medium",
        raw: { hsts: !!hasHsts, xss: !!hasXssProtection, contentType: !!hasContentType, frameOptions: !!hasFrameOptions },
      });
    } catch (err) {
      results.push({
        checkName: "web_reachability",
        status: "error",
        title: "Web Reachability",
        description: `Unable to reach URL: ${err instanceof Error ? err.message : "unknown error"}`,
        severity: "high",
        raw: { error: String(err) },
      });
    }

    return results;
  }

  private async checkSSL(hostname: string): Promise<NormalizedResult[]> {
    const results: NormalizedResult[] = [];
    const target = hostname.replace(/^https?:\/\//, "").split("/")[0];

    try {
      const response = await fetch(`https://${target}`, {
        method: "HEAD",
      });

      const expiresStr = response.headers.get("expires");
      results.push({
        checkName: "ssl_certificate",
        status: "pass",
        title: "SSL Certificate Check",
        description: `SSL certificate is valid for ${target}`,
        severity: "informational",
        raw: { expires: expiresStr || "unknown" },
      });
    } catch {
      results.push({
        checkName: "ssl_certificate",
        status: "fail",
        title: "SSL Certificate Invalid",
        description: `Unable to establish HTTPS connection to ${target}`,
        severity: "high",
        raw: { hostname: target },
      });
    }

    return results;
  }

  private async checkEmailSecurity(domain: string): Promise<NormalizedResult[]> {
    const results: NormalizedResult[] = [];
    const target = domain.replace(/^https?:\/\//, "").split("/")[0];

    try {
      const dnsResponse = await fetch(
        `https://dns.google/resolve?name=${target}&type=TXT`
      );
      const dnsData = await dnsResponse.json();
      const txtRecords: string[] = (dnsData?.Answer || []).map(
        (a: { data: string }) => a.data
      );

      const hasSPF = txtRecords.some((r) => r.startsWith("v=spf1"));
      const hasDKIM = txtRecords.some((r) => r.includes("dkim"));

      results.push({
        checkName: "spf_record",
        status: hasSPF ? "pass" : "fail",
        title: "SPF Record",
        description: hasSPF
          ? "SPF record found"
          : "Missing SPF record — email spoofing possible",
        severity: hasSPF ? "informational" : "high",
        raw: { records: txtRecords },
      });

      results.push({
        checkName: "dkim_record",
        status: hasDKIM ? "pass" : "warn",
        title: "DKIM Record",
        description: hasDKIM
          ? "DKIM records found"
          : "No DKIM records found",
        severity: "medium",
        raw: { records: txtRecords },
      });
    } catch {
      results.push({
        checkName: "dns_lookup",
        status: "error",
        title: "DNS Lookup Failed",
        description: `Unable to query DNS records for ${target}`,
        severity: "medium",
        raw: { domain: target },
      });
    }

    return results;
  }

  private async checkPorts(target: string): Promise<NormalizedResult[]> {
    return [
      {
        checkName: "port_scan",
        status: "warn",
        title: "Port Scan (External Service)",
        description: `Port scanning requires external integration. Submit ${target} to configured scanner.`,
        severity: "informational",
        raw: { target, note: "external_scanner_required" },
      },
    ];
  }
}
