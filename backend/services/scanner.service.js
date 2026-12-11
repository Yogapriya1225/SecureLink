const { URL } = require("url");

const DEFAULT_SCORING_CONFIG = {
    thresholds: {
        suspicious: 30,
        malicious: 60
    },
    weights: {
        nonHttps: 15,
        ipAddressHost: 35,
        embeddedCredentials: 30,
        punycodeHost: 25,
        urlShortener: 20,
        misleadingSubdomain: 25,
        brandImpersonation: 25,
        excessiveSubdomains: 15,
        veryDeepSubdomainsExtra: 5,
        sharedHostingPlatform: 15,
        singleHyphenDomain: 5,
        multipleHyphensDomain: 12,
        nonStandardPort: 15,
        longUrl: 10,
        veryLongUrlExtra: 5,
        obfuscatedStructure: 15,
        suspiciousExtension: 20,
        riskyTld: 10,
        authKeywordEach: 8,
        authKeywordMax: 24,
        highRiskKeywordEach: 20,
        highRiskKeywordMax: 35
    }
};

const AUTH_KEYWORDS = [
    "login",
    "signin",
    "verify",
    "verification",
    "password",
    "passwd",
    "account",
    "banking",
    "confirm",
    "secure",
    "security",
    "update",
    "wallet",
    "recover",
    "unlock",
    "suspended",
    "billing",
    "invoice"
];

const HIGH_RISK_KEYWORDS = [
    "phishing",
    "malware",
    "ransomware",
    "trojan",
    "keylogger",
    "credential",
    "webscr",
    "phish",
    "spoof",
    "stealer"
];

const SHORTENER_DOMAINS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "shorturl.at",
    "cutt.ly",
    "ow.ly",
    "rb.gy",
    "rebrand.ly",
    "tiny.cc",
    "buff.ly",
    "goo.gl",
    "v.gd",
    "t.ly",
    "soo.gd",
    "cli.re",
    "bl.ink",
    "s.id"
];

const SHARED_HOSTING_PLATFORMS = [
    "appspot.com",
    "web.app",
    "firebaseapp.com",
    "herokuapp.com",
    "vercel.app",
    "netlify.app",
    "pages.dev",
    "workers.dev",
    "github.io",
    "000webhostapp.com",
    "duckdns.org",
    "no-ip.com",
    "ddns.net",
    "ngrok.io",
    "ngrok-free.app",
    "trycloudflare.com",
    "glitch.me",
    "replit.app",
    "blogspot.com",
    "weebly.com",
    "wixsite.com"
];

const RISKY_TLDS = [
    "zip",
    "mov",
    "tk",
    "ml",
    "ga",
    "cf",
    "gq",
    "top",
    "xyz",
    "icu",
    "buzz",
    "click",
    "work",
    "support",
    "country",
    "stream"
];

const SUSPICIOUS_EXTENSIONS = [
    ".exe",
    ".scr",
    ".bat",
    ".cmd",
    ".ps1",
    ".vbs",
    ".hta",
    ".apk",
    ".iso",
    ".dmg"
];

const BRAND_OFFICIAL_DOMAINS = {
    paypal: ["paypal.com"],
    google: ["google.com", "googleapis.com", "gstatic.com", "youtube.com"],
    microsoft: [
        "microsoft.com",
        "microsoftonline.com",
        "live.com",
        "outlook.com",
        "office.com",
        "office365.com"
    ],
    apple: ["apple.com", "icloud.com"],
    amazon: ["amazon.com", "amazon.co.uk", "amazon.in", "amazonaws.com"],
    netflix: ["netflix.com"],
    facebook: ["facebook.com", "fb.com", "meta.com"],
    instagram: ["instagram.com"],
    chase: ["chase.com"],
    bankofamerica: ["bankofamerica.com"],
    wellsfargo: ["wellsfargo.com"],
    citibank: ["citibank.com", "citi.com"],
    dropbox: ["dropbox.com"],
    linkedin: ["linkedin.com"],
    github: ["github.com", "github.io"],
    binance: ["binance.com"],
    coinbase: ["coinbase.com"],
    metamask: ["metamask.io"],
    dhl: ["dhl.com"],
    fedex: ["fedex.com"],
    usps: ["usps.com"]
};

const MULTI_PART_PUBLIC_SUFFIXES = new Set([
    "co.uk",
    "org.uk",
    "ac.uk",
    "gov.uk",
    "com.au",
    "net.au",
    "org.au",
    "co.in",
    "net.in",
    "org.in",
    "co.jp",
    "com.br",
    "co.za",
    "co.nz"
]);

const SUBDOMAIN_TLD_SPOOF_TOKENS = new Set([
    "com",
    "net",
    "org",
    "edu",
    "gov"
]);

function isIpAddressHost(hostname) {
    // Dotted IPv4 (validate 0-255 octets)
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
        const octets = hostname.split(".").map(Number);
        return octets.every((octet) => octet >= 0 && octet <= 255);
    }

    // Bracketed IPv6
    if (/^\[[0-9a-f:]+\]$/i.test(hostname)) {
        return true;
    }

    // Single-integer or hex IP obfuscation
    if (/^(?:0x[0-9a-f]+|\d{8,10})$/i.test(hostname)) {
        return true;
    }

    return false;
}

function extractDomainParts(hostname) {
    const cleanHost = hostname.replace(/^www\./, "");
    const labels = cleanHost.split(".").filter(Boolean);

    if (labels.length < 2) {
        return {
            cleanHost,
            labels,
            registrableDomain: cleanHost,
            subdomainLabels: []
        };
    }

    const lastTwo = labels.slice(-2).join(".");
    const registrableCount =
        labels.length >= 3 && MULTI_PART_PUBLIC_SUFFIXES.has(lastTwo) ? 3 : 2;

    return {
        cleanHost,
        labels,
        registrableDomain: labels.slice(-registrableCount).join("."),
        subdomainLabels: labels.slice(0, labels.length - registrableCount)
    };
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findMatchedKeywords(text, keywords) {
    return keywords.filter((word) => {
        const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(word)}([^a-z0-9]|$)`, "i");
        return pattern.test(text);
    });
}

function mergeConfig(customConfig = {}) {
    return {
        thresholds: {
            ...DEFAULT_SCORING_CONFIG.thresholds,
            ...(customConfig.thresholds || {})
        },
        weights: {
            ...DEFAULT_SCORING_CONFIG.weights,
            ...(customConfig.weights || {})
        }
    };
}

function classifyThreatLevel(score, thresholds) {
    if (score >= thresholds.malicious) return "Malicious";
    if (score >= thresholds.suspicious) return "Suspicious";
    return "Safe";
}

async function queryGoogleSafeBrowsing(urlToCheck, apiKey) {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(
        apiKey
    )}`;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            client: {
                clientId: "securelink",
                clientVersion: "1.0.0"
            },
            threatInfo: {
                threatTypes: [
                    "MALWARE",
                    "SOCIAL_ENGINEERING",
                    "UNWANTED_SOFTWARE",
                    "POTENTIALLY_HARMFUL_APPLICATION"
                ],
                platformTypes: ["ANY_PLATFORM"],
                threatEntryTypes: ["URL"],
                threatEntries: [{ url: urlToCheck }]
            }
        }),
        signal: AbortSignal.timeout(4000)
    });

    if (!response.ok) {
        throw new Error(`Safe Browsing API error (${response.status})`);
    }

    const data = await response.json();
    const matches = Array.isArray(data.matches) ? data.matches : [];

    return {
        matched: matches.length > 0,
        threatTypes: [...new Set(matches.map((item) => item.threatType).filter(Boolean))]
    };
}

function buildRuleSummary(threatLevel, hasIndicators, externalNote) {
    const base =
        threatLevel === "Malicious"
            ? "High-risk phishing or malicious URL patterns were detected by rule-based analysis."
            : threatLevel === "Suspicious"
                ? "Suspicious URL patterns were detected by rule-based analysis. Caution and manual verification are recommended."
                : hasIndicators
                    ? "Minor risk signals were observed, but the URL remains within the Safe rule-based threshold."
                    : "No suspicious URL patterns were detected by the rule-based scanner.";

    return `${base} ${externalNote}`.trim();
}

function evaluateRules(originalURL, config) {
    const parsedURL = new URL(originalURL);
    const hostname = parsedURL.hostname.toLowerCase();
    const { weights, thresholds } = config;

    let score = 0;
    const indicatorDetails = [];

    const addIndicator = (rule, points, message) => {
        if (points <= 0) return;
        score += points;
        indicatorDetails.push({
            rule,
            points,
            message: `${message} (+${points})`
        });
    };

    // 1. Non-HTTPS protocol
    if (parsedURL.protocol !== "https:") {
        addIndicator(
            "non_https",
            weights.nonHttps,
            "Website does not use HTTPS: unencrypted HTTP traffic can be intercepted or modified"
        );
    }

    // 2. IP-address-based host
    const isIpHost = isIpAddressHost(hostname);
    if (isIpHost) {
        addIndicator(
            "ip_address_host",
            weights.ipAddressHost,
            "URL uses an IP address instead of a domain name"
        );
    }

    // 3. Embedded credentials
    if (parsedURL.username || parsedURL.password) {
        addIndicator(
            "embedded_credentials",
            weights.embeddedCredentials,
            "URL contains embedded login credentials before the host"
        );
    }

    // 4. Punycode / IDN encoding
    if (hostname.includes("xn--")) {
        addIndicator(
            "punycode_host",
            weights.punycodeHost,
            "Domain contains Punycode-encoded international characters (xn--)"
        );
    }

    // 5. Public URL shortener check
    const hostWithoutWww = hostname.replace(/^www\./, "");
    if (SHORTENER_DOMAINS.includes(hostWithoutWww)) {
        addIndicator(
            "url_shortener",
            weights.urlShortener,
            `URL uses a public URL shortening service (${hostWithoutWww}) that conceals the final destination`
        );
    }

    // Domain structural checks (skip for raw IP hosts)
    if (!isIpHost) {
        const { cleanHost, labels, registrableDomain, subdomainLabels } =
            extractDomainParts(hostname);

        // 6. Excessive subdomains
        if (labels.length >= 5) {
            addIndicator(
                "excessive_subdomains",
                weights.excessiveSubdomains + weights.veryDeepSubdomainsExtra,
                `URL has an excessive subdomain depth (${labels.length} domain labels)`
            );
        } else if (labels.length === 4) {
            addIndicator(
                "excessive_subdomains",
                weights.excessiveSubdomains,
                `URL contains an unusually deep subdomain structure (${labels.length} domain labels)`
            );
        }

        // 7. Misleading domain-like TLD token inside subdomain (e.g. paypal.com.attacker.xyz)
        const spoofedTldTokens = subdomainLabels.filter((label) =>
            SUBDOMAIN_TLD_SPOOF_TOKENS.has(label)
        );
        if (spoofedTldTokens.length > 0) {
            addIndicator(
                "misleading_subdomain",
                weights.misleadingSubdomain,
                `Misleading domain-like token (.${spoofedTldTokens.join(", .")}) found inside subdomain (${subdomainLabels.join(".")})`
            );
        }

        // 8. Brand impersonation in subdomain or non-official lookalike domain
        const hostTokens = cleanHost.split(/[-.]/).filter(Boolean);
        const matchedBrands = Object.entries(BRAND_OFFICIAL_DOMAINS)
            .filter(([brand, officialDomains]) => {
                if (officialDomains.includes(registrableDomain)) {
                    return false;
                }
                return hostTokens.includes(brand);
            })
            .map(([brand]) => brand);

        if (matchedBrands.length > 0) {
            addIndicator(
                "brand_impersonation",
                weights.brandImpersonation,
                `Potential brand impersonation detected (${matchedBrands.join(", ")}) on non-official domain ${registrableDomain}`
            );
        }

        // 9. Shared cloud / free hosting / dynamic DNS subdomain
        const matchedPlatform = SHARED_HOSTING_PLATFORMS.find(
            (platform) =>
                hostname !== platform && hostname.endsWith(`.${platform}`)
        );
        if (matchedPlatform) {
            addIndicator(
                "shared_hosting_platform",
                weights.sharedHostingPlatform,
                `URL is hosted on a shared cloud or dynamic DNS subdomain (${matchedPlatform})`
            );
        }

        // 10. Hyphens in domain (ignore xn-- prefix)
        const hostWithoutPunycode = cleanHost.replace(/xn--/g, "");
        const hyphenCount = (hostWithoutPunycode.match(/-/g) || []).length;
        if (hyphenCount >= 2) {
            addIndicator(
                "multiple_hyphens",
                weights.multipleHyphensDomain,
                `Domain contains multiple hyphens (${hyphenCount}), often seen in lookalike domains`
            );
        } else if (hyphenCount === 1) {
            addIndicator(
                "single_hyphen",
                weights.singleHyphenDomain,
                "Domain contains a hyphen"
            );
        }

        // 11. High-abuse TLDs
        const tld = labels[labels.length - 1];
        if (tld && RISKY_TLDS.includes(tld)) {
            addIndicator(
                "risky_tld",
                weights.riskyTld,
                `Domain uses a commonly abused top-level domain (.${tld})`
            );
        }
    }

    // 12. Unusual URL structures
    if (parsedURL.port && !["80", "443"].includes(parsedURL.port)) {
        addIndicator(
            "non_standard_port",
            weights.nonStandardPort,
            `URL specifies a non-standard port (:${parsedURL.port})`
        );
    }

    if (originalURL.length > 180) {
        addIndicator(
            "excessive_length",
            weights.longUrl + weights.veryLongUrlExtra,
            `URL is unusually long (${originalURL.length} characters)`
        );
    } else if (originalURL.length > 100) {
        addIndicator(
            "long_url",
            weights.longUrl,
            `URL length exceeds 100 characters (${originalURL.length} characters)`
        );
    }

    const pathAndQuery = `${parsedURL.pathname}${parsedURL.search}${parsedURL.hash}`;
    const percentEncodedCount = (pathAndQuery.match(/%[0-9a-f]{2}/gi) || []).length;
    if (
        pathAndQuery.includes("@") ||
        parsedURL.pathname.includes("//") ||
        percentEncodedCount >= 4
    ) {
        addIndicator(
            "obfuscated_structure",
            weights.obfuscatedStructure,
            "URL contains unusual path/query structure (@ symbol, double slashes, or heavy percent-encoding)"
        );
    }

    const lowerPath = parsedURL.pathname.toLowerCase();
    const matchedExtension = SUSPICIOUS_EXTENSIONS.find((ext) =>
        lowerPath.endsWith(ext)
    );
    if (matchedExtension) {
        addIndicator(
            "suspicious_extension",
            weights.suspiciousExtension,
            `URL points directly to a potentially dangerous executable or package (${matchedExtension})`
        );
    }

    // 13. Suspicious keywords (tiered to prevent single auth word false positives)
    const searchableText = `${hostname}${parsedURL.pathname}${parsedURL.search}`.toLowerCase();

    const matchedHighRisk = findMatchedKeywords(searchableText, HIGH_RISK_KEYWORDS);
    if (matchedHighRisk.length > 0) {
        const points = Math.min(
            matchedHighRisk.length * weights.highRiskKeywordEach,
            weights.highRiskKeywordMax
        );
        addIndicator(
            "high_risk_keywords",
            points,
            `High-risk phishing or threat keywords found: ${matchedHighRisk.join(", ")}`
        );
    }

    const matchedAuthWords = findMatchedKeywords(searchableText, AUTH_KEYWORDS);
    if (matchedAuthWords.length > 0) {
        const points = Math.min(
            matchedAuthWords.length * weights.authKeywordEach,
            weights.authKeywordMax
        );
        addIndicator(
            "auth_keywords",
            points,
            `Account or authentication keywords found: ${matchedAuthWords.join(", ")}`
        );
    }

    const finalScore = Math.min(score, 100);
    const threatLevel = classifyThreatLevel(finalScore, thresholds);

    return {
        threat_level: threatLevel,
        threat_score: finalScore,
        detected_indicators: indicatorDetails.map((item) => item.message),
        indicator_details: indicatorDetails
    };
}

function createScanner(customConfig = {}) {
    const config = mergeConfig(customConfig);

    return async function scanURL(originalURL, options = {}) {
        const ruleResult = evaluateRules(originalURL, config);

        const apiKey =
            options.safeBrowsingApiKey !== undefined
                ? options.safeBrowsingApiKey
                : process.env.GOOGLE_SAFE_BROWSING_API_KEY;

        const externalLookup =
            options.externalLookup ||
            (apiKey ? (url) => queryGoogleSafeBrowsing(url, apiKey) : null);

        if (!externalLookup) {
            return {
                threat_level: ruleResult.threat_level,
                threat_score: ruleResult.threat_score,
                detected_indicators: ruleResult.detected_indicators,
                indicator_details: ruleResult.indicator_details,
                detection_method: "rule_based",
                external_api_configured: false,
                analysis_summary: buildRuleSummary(
                    ruleResult.threat_level,
                    ruleResult.detected_indicators.length > 0,
                    "External threat-intelligence API is not configured, so this result is based on rule-based analysis rather than verified threat-intelligence."
                )
            };
        }

        try {
            const externalResult = await externalLookup(originalURL);

            if (externalResult?.matched) {
                const threatTypesLabel =
                    externalResult.threatTypes?.length > 0
                        ? externalResult.threatTypes.join(", ")
                        : "THREAT_MATCH";
                const combinedScore = Math.max(ruleResult.threat_score, 95);
                const indicators = [
                    `Verified external threat-intelligence match (${threatTypesLabel})`,
                    ...ruleResult.detected_indicators
                ];

                return {
                    threat_level: "Malicious",
                    threat_score: combinedScore,
                    detected_indicators: indicators,
                    indicator_details: [
                        {
                            rule: "external_threat_intel",
                            points: combinedScore,
                            message: indicators[0]
                        },
                        ...ruleResult.indicator_details
                    ],
                    detection_method: "external_api",
                    external_api_configured: true,
                    analysis_summary:
                        "Verified external threat-intelligence flagged this URL as malicious."
                };
            }

            return {
                threat_level: ruleResult.threat_level,
                threat_score: ruleResult.threat_score,
                detected_indicators: ruleResult.detected_indicators,
                indicator_details: ruleResult.indicator_details,
                detection_method: "rule_based",
                external_api_configured: true,
                analysis_summary: buildRuleSummary(
                    ruleResult.threat_level,
                    ruleResult.detected_indicators.length > 0,
                    "External threat-intelligence lookup reported no active threat match; verdict reflects rule-based URL analysis."
                )
            };
        } catch {
            return {
                threat_level: ruleResult.threat_level,
                threat_score: ruleResult.threat_score,
                detected_indicators: ruleResult.detected_indicators,
                indicator_details: ruleResult.indicator_details,
                detection_method: "rule_based",
                external_api_configured: true,
                analysis_summary: buildRuleSummary(
                    ruleResult.threat_level,
                    ruleResult.detected_indicators.length > 0,
                    "External threat-intelligence lookup was unavailable, so this evaluation fell back to rule-based analysis."
                )
            };
        }
    };
}

const scanURL = createScanner();

scanURL.scanURL = scanURL;
scanURL.createScanner = createScanner;
scanURL.DEFAULT_SCORING_CONFIG = DEFAULT_SCORING_CONFIG;

module.exports = scanURL;
