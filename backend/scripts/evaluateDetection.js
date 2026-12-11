// Standalone evaluation on a separate curated test set covering all 5 URL categories:
//   npm run evaluate:detection
// Computes precision, recall, F1-score, and false-positive rate (flag = Medium Risk or High Risk).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeWithRules } from '../services/ruleBasedDetectionService.js';
import { initML, predictPhishing } from '../services/mlDetectionService.js';
import { combineEvidence } from '../services/urlDetectionService.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = path.join(here, '..', 'ml', 'data', 'Dataset.csv');

const SEPARATE_TEST_URLS = [
  // 1. Known phishing-style URLs
  { url: 'http://paypal-secure-login.account-update.tk/signin', label: 1, category: 'known_phishing', dns: 'unresolvable' },
  { url: 'http://paypal.com@203.0.113.5/verify', label: 1, category: 'known_phishing', dns: 'skipped' },
  { url: 'http://paypa1.com/login', label: 1, category: 'known_phishing', dns: 'unresolvable' },
  { url: 'http://192.168.1.10/secure/banking/login', label: 1, category: 'known_phishing', dns: 'skipped' },

  // 2. Known legitimate URLs
  { url: 'https://www.google.com/search?q=security', label: 0, category: 'known_legitimate', dns: 'resolved', age: 9000 },
  { url: 'https://github.com/nodejs/node', label: 0, category: 'known_legitimate', dns: 'resolved', age: 6000 },
  { url: 'https://www.apple.com/iphone/', label: 0, category: 'known_legitimate', dns: 'resolved', age: 9000 },
  { url: 'https://chatgpt.com/', label: 0, category: 'known_legitimate', dns: 'resolved', age: 1000 },

  // 3. Newly created phishing-style URLs absent from dataset
  { url: 'https://chtgpt.com.in/auth/login', label: 1, category: 'unseen_phishing', dns: 'unresolvable' },
  { url: 'https://rnicrosoft-support.xyz/account/verify', label: 1, category: 'unseen_phishing', dns: 'unresolvable' },
  { url: 'https://verify-hdfcbank-kyc.top/update?redirect=http://evil.tk', label: 1, category: 'unseen_phishing', dns: 'unresolvable' },
  { url: 'https://аpple-support-portal.com/signin', label: 1, category: 'unseen_phishing', dns: 'unresolvable' },
  { url: 'https://login.secure.account.verify.my-bank-portal-2026.click/kyc', label: 1, category: 'unseen_phishing', dns: 'unresolvable' },

  // 4. Newly created legitimate-style URLs absent from dataset
  { url: 'https://freshcampusnotes2026.org/', label: 0, category: 'unseen_legitimate', dns: 'resolved', age: 12 },
  { url: 'https://localbakerymenu.in/orders', label: 0, category: 'unseen_legitimate', dns: 'resolved', age: 18 },
  { url: 'https://devportfolio-2026.dev/projects', label: 0, category: 'unseen_legitimate', dns: 'resolved', age: 25 },
  { url: 'https://openresearchhub.org/papers', label: 0, category: 'unseen_legitimate', dns: 'resolved', age: 120 },

  // 5. Suspicious-looking but legitimate URLs
  { url: 'https://accounts.google.com/signin/v2/identifier', label: 0, category: 'suspicious_legitimate', dns: 'resolved', age: 9000 },
  { url: 'https://example.org/login/verify', label: 0, category: 'suspicious_legitimate', dns: 'resolved', age: 5000 },
  { url: 'https://pineapple.com/products/fresh-juice', label: 0, category: 'suspicious_legitimate', dns: 'resolved', age: 5000 },
  { url: 'https://my-long-university-portal-project.edu/student/account', label: 0, category: 'suspicious_legitimate', dns: 'resolved', age: 1000 },
];

async function main() {
  await initML();

  if (fs.existsSync(datasetPath)) {
    const raw = fs.readFileSync(datasetPath, 'utf8');
    const overlap = SEPARATE_TEST_URLS.filter((item) => raw.includes(item.url));
    console.log(`Dataset overlap check against Dataset.csv: ${overlap.length} exact URL match(es)`);
  }

  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  console.log('\nCategory Results:');
  for (const sample of SEPARATE_TEST_URLS) {
    const domainInfo = {
      status: sample.dns,
      resolved: sample.dns === 'resolved' ? true : sample.dns === 'unresolvable' ? false : null,
      registrar_age_days: sample.age ?? null,
      note: '',
    };
    const result = combineEvidence(
      analyzeWithRules(sample.url),
      predictPhishing(sample.url),
      { status: 'not_configured', matches: [] },
      domainInfo
    );
    const predictedPositive = result.threat_level === 'Medium Risk' || result.threat_level === 'High Risk';
    if (predictedPositive && sample.label === 1) tp += 1;
    else if (predictedPositive && sample.label === 0) fp += 1;
    else if (!predictedPositive && sample.label === 1) fn += 1;
    else tn += 1;

    const ok = (predictedPositive ? 1 : 0) === sample.label;
    console.log(`${ok ? 'PASS' : 'MISS'} [${sample.category}] ${sample.url} -> ${result.threat_level} (${result.threat_score}/100)`);
  }

  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  const fpr = fp / (fp + tn || 1);

  console.log('\nMetrics on separate evaluation set:');
  console.log(`Total samples:        ${SEPARATE_TEST_URLS.length}`);
  console.log(`Precision:            ${precision.toFixed(4)}`);
  console.log(`Recall:               ${recall.toFixed(4)}`);
  console.log(`F1-score:             ${f1.toFixed(4)}`);
  console.log(`False-positive rate:  ${fpr.toFixed(4)}`);
  console.log(`Confusion matrix:     TP=${tp}, FP=${fp}, TN=${tn}, FN=${fn}`);
}

main().catch((err) => {
  console.error('Evaluation failed:', err);
  process.exit(1);
});
