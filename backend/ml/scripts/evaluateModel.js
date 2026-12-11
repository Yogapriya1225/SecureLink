// npm run evaluate:ml  -> measures the saved model on the held-out test split.
import * as tf from '@tensorflow/tfjs';
import { loadDataset, metrics } from './dataset.js';
import { loadModel } from './modelStore.js';
import { scale } from '../../services/mlFeatures.js';

async function main() {
  const { model, meta } = await loadModel();
  const { splits: { test } } = await loadDataset();
  const probs = Array.from(model.predict(tf.tensor2d(test.map((r) => scale(r.x, meta.mean, meta.std)))).dataSync());
  const result = metrics(probs, test.map((r) => r.y), meta.threshold);
  console.log(`Test rows: ${test.length}, threshold: ${meta.threshold}`);
  for (const key of ['accuracy', 'precision', 'recall', 'f1']) console.log(`${key.padEnd(10)} ${result[key].toFixed(4)}`);
  console.log('Confusion matrix (phishing = positive):', result.confusionMatrix);
}

main().catch((error) => { console.error('[ERROR] Evaluation failed:', error.message); process.exit(1); });
