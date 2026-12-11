// Optional ML prediction. The app keeps working when no trained model exists.
import * as tf from '@tensorflow/tfjs';
import { extractFeatures, FEATURE_NAMES, scale } from './mlFeatures.js';
import { loadModel } from '../ml/scripts/modelStore.js';
import { logger } from '../utils/logger.js';

let state = null; // { model, meta }

export async function initML() {
  try {
    const loaded = await loadModel();
    if (JSON.stringify(loaded.meta.featureNames) !== JSON.stringify(FEATURE_NAMES)) {
      throw new Error('Model was trained with different features. Run: npm run train:ml');
    }
    state = loaded;
    logger.info(`ML model loaded (trained ${loaded.meta.trainedAt})`);
  } catch (error) {
    state = null;
    if (error.code === 'ENOENT') logger.warn('ML detection unavailable: no trained model. Using rule-based detection only.');
    else logger.error('ML model loading failed. ML detection unavailable', error);
  }
}

// Returns { probability, threshold } where probability is "chance of phishing", or null.
export function predictPhishing(url) {
  if (!state) return null;
  const features = extractFeatures(url);
  if (!features) return null;
  const { model, meta } = state;
  const probability = tf.tidy(() => model.predict(tf.tensor2d([scale(features, meta.mean, meta.std)])).dataSync()[0]);
  return { probability, threshold: meta.threshold };
}
