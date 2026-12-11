// npm run train:ml   (run manually; the server never trains)
import * as tf from '@tensorflow/tfjs';
import { loadDataset, metrics } from './dataset.js';
import { saveModel, MODEL_DIR } from './modelStore.js';
import { FEATURE_NAMES, scale } from '../../services/mlFeatures.js';

const EPOCHS = Number(process.env.ML_EPOCHS) || 20;

async function main() {
  const { splits, stats } = await loadDataset();
  console.log('Columns:', stats.columns.join(', '));
  console.log(`Rows read: ${stats.read}, invalid: ${stats.invalid}, duplicate hosts: ${stats.duplicates}, conflicting: ${stats.conflicting}, phishing label: ${stats.phishingLabel}`);
  const { train, validation, test } = splits;
  console.log(`Split sizes -> train ${train.length}, validation ${validation.length}, test ${test.length}`);
  if (!train.length || !validation.length || !test.length) throw new Error('Not enough data to create all three splits');

  // Scaling values come from the TRAINING set only (avoids data leakage).
  const mean = FEATURE_NAMES.map((_, i) => train.reduce((s, r) => s + r.x[i], 0) / train.length);
  const std = FEATURE_NAMES.map((_, i) => Math.sqrt(train.reduce((s, r) => s + (r.x[i] - mean[i]) ** 2, 0) / train.length) || 1);
  const toX = (rows) => tf.tensor2d(rows.map((r) => scale(r.x, mean, std)));
  const toY = (rows) => tf.tensor2d(rows.map((r) => [r.y]));

  tf.util.shuffle(train);
  const model = tf.sequential();
  model.add(tf.layers.dense({ inputShape: [FEATURE_NAMES.length], units: 32, activation: 'relu' }));
  model.add(tf.layers.dropout({ rate: 0.2 }));
  model.add(tf.layers.dense({ units: 16, activation: 'relu' }));
  model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
  model.compile({ optimizer: tf.train.adam(0.001), loss: 'binaryCrossentropy', metrics: ['accuracy'] });

  await model.fit(toX(train), toY(train), {
    epochs: EPOCHS,
    batchSize: 512,
    validationData: [toX(validation), toY(validation)],
    verbose: 0,
    callbacks: { onEpochEnd: (e, l) => console.log(`Epoch ${e + 1}/${EPOCHS} loss=${l.loss.toFixed(4)} val_loss=${l.val_loss.toFixed(4)}`) },
  });

  const predict = (rows) => Array.from(model.predict(toX(rows)).dataSync());
  // Threshold choice (VALIDATION set): the best F1 among thresholds with precision >= 0.90,
  // otherwise the best F1 overall. The test set is not used for this.
  const labels = validation.map((r) => r.y);
  const probs = predict(validation);
  const candidates = Array.from({ length: 19 }, (_, i) => (i + 1) * 0.05).map((t) => ({ t, ...metrics(probs, labels, t) }));
  const precise = candidates.filter((c) => c.precision >= 0.9);
  const best = (precise.length ? precise : candidates).reduce((a, b) => (b.f1 > a.f1 ? b : a));

  const testMetrics = metrics(predict(test), test.map((r) => r.y), best.t);
  await saveModel(model, {
    featureNames: FEATURE_NAMES, mean, std, threshold: Number(best.t.toFixed(2)),
    trainedAt: new Date().toISOString(), validationMetrics: best, testMetrics,
  });
  console.log(`Chosen threshold: ${best.t.toFixed(2)}`);
  console.log('Test metrics:', testMetrics);
  console.log(`Model saved to ${MODEL_DIR}`);
}

main().catch((error) => { console.error('[ERROR] Training failed:', error.message); process.exit(1); });
