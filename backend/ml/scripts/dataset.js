// Reads the CSV, cleans it, removes duplicates and splits it by domain.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parse } from 'csv-parse';
import { extractFeatures, groupKey } from '../../services/mlFeatures.js';
import { DATA_DIR } from './modelStore.js';

export function findCsv() {
  const file = fs.existsSync(DATA_DIR) && fs.readdirSync(DATA_DIR).find((f) => f.toLowerCase().endsWith('.csv'));
  if (!file) throw new Error(`No CSV found in ${DATA_DIR}. See ml/README.md for download steps.`);
  return path.join(DATA_DIR, file);
}

// All URLs of one domain hash to the same split, so no domain appears in two splits.
function splitFor(group) {
  const bucket = createHash('sha256').update(group).digest().readUInt32BE(0) % 100;
  return bucket < 70 ? 'train' : bucket < 85 ? 'validation' : 'test';
}

export async function loadDataset(file = findCsv()) {
  const parser = fs.createReadStream(file).pipe(parse({ columns: true, bom: true, skip_records_with_error: true }));
  const rows = new Map(); // key = host features source, value = row or null when labels conflict
  const stats = { read: 0, invalid: 0, duplicates: 0, conflicting: 0, columns: [], phishingLabel: '1' };

  for await (const record of parser) {
    if (!stats.read) {
      stats.columns = Object.keys(record);
      // PhiUSIIL uses uppercase URL + FILENAME with 0 = phishing, 1 = legitimate.
      if ('FILENAME' in record && 'URL' in record) stats.phishingLabel = '0';
    }
    stats.read += 1;
    const url = (record.URL ?? record.url ?? '').trim();
    const label = String(record.label ?? '').trim();
    const features = url && (label === '0' || label === '1') ? extractFeatures(url) : null;
    const group = features && groupKey(url);
    if (!group || !features.every(Number.isFinite)) { stats.invalid += 1; continue; }

    // The model only sees the host, so de-duplicate by host.
    const key = new URL(/^https?:\/\//i.test(url) ? url : `http://${url}`).hostname.replace(/^www\./, '');
    const y = label === stats.phishingLabel ? 1 : 0; // model target: 1 = phishing
    if (rows.has(key)) {
      stats.duplicates += 1;
      if (rows.get(key) && rows.get(key).y !== y) { rows.set(key, null); stats.conflicting += 1; }
      continue;
    }
    rows.set(key, { x: features, y, split: splitFor(group) });
  }

  const splits = { train: [], validation: [], test: [] };
  for (const row of rows.values()) if (row) splits[row.split].push(row);
  return { splits, stats };
}

export function metrics(probabilities, labels, threshold) {
  let tp = 0; let fp = 0; let tn = 0; let fn = 0;
  labels.forEach((y, i) => {
    const predicted = probabilities[i] >= threshold ? 1 : 0;
    if (predicted && y) tp += 1; else if (predicted) fp += 1; else if (y) fn += 1; else tn += 1;
  });
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  return {
    accuracy: (tp + tn) / (labels.length || 1),
    precision, recall,
    f1: (2 * precision * recall) / (precision + recall || 1),
    confusionMatrix: { truePhishing: tp, falsePhishing: fp, trueLegitimate: tn, missedPhishing: fn },
  };
}
