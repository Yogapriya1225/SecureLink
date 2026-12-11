// Saves/loads a TensorFlow.js model as plain files. (The pure-JS package has no file:// support.)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as tf from '@tensorflow/tfjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.ML_DATA_DIR || path.join(here, '..', 'data');
export const MODEL_DIR = process.env.ML_MODEL_DIR || path.join(here, '..', 'models');

export async function saveModel(model, meta) {
  await fs.mkdir(MODEL_DIR, { recursive: true });
  await model.save(tf.io.withSaveHandler(async (artifacts) => {
    const { weightData, ...json } = artifacts;
    const buffers = Array.isArray(weightData) ? weightData : [weightData];
    await fs.writeFile(path.join(MODEL_DIR, 'weights.bin'), Buffer.concat(buffers.map((b) => Buffer.from(b))));
    await fs.writeFile(path.join(MODEL_DIR, 'model.json'), JSON.stringify(json));
    return { modelArtifactsInfo: { dateSaved: new Date(), modelTopologyType: 'JSON' } };
  }));
  await fs.writeFile(path.join(MODEL_DIR, 'meta.json'), JSON.stringify(meta, null, 2));
}

export async function loadModel() {
  const read = (file) => fs.readFile(path.join(MODEL_DIR, file));
  const json = JSON.parse(await read('model.json'));
  const meta = JSON.parse(await read('meta.json'));
  const bin = await read('weights.bin');
  const weightData = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
  const model = await tf.loadLayersModel(tf.io.fromMemory({ ...json, weightData }));
  return { model, meta };
}
