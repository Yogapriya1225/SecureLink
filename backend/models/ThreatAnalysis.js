import mongoose from 'mongoose';

export const THREAT_LEVELS = ['Low Risk', 'Medium Risk', 'High Risk', 'Unknown'];

const indicator = new mongoose.Schema(
  { code: String, description: String, weight: Number, source: String },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    url_scan_id: { type: mongoose.Schema.Types.ObjectId, ref: 'URLScan', required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    normalized_url: { type: String, required: true },
    threat_level: { type: String, enum: THREAT_LEVELS, required: true },
    threat_score: { type: Number, min: 0, max: 100, required: true },
    detected_indicators: [indicator],
    analysis_summary: { type: String, required: true },
    explanation: { type: String, default: '' },
    detection_method: { type: String, required: true },
    ml_prediction: {
      available: { type: Boolean, default: false },
      label: { type: String, default: null },
      probability: { type: Number, default: null },
      threshold: { type: Number, default: null },
      confidence: { type: Number, default: null },
    },
    threat_intelligence: {
      status: { type: String, default: 'not_configured' },
      source: { type: String, default: null },
      matches: { type: [String], default: [] },
    },
    domain_intelligence: {
      status: { type: String, default: 'skipped' },
      resolved: { type: Boolean, default: null },
      registrar_age_days: { type: Number, default: null },
      note: { type: String, default: '' },
    },
    gemini_analysis: {
      status: { type: String, default: 'not_configured' },
      assessment: { type: String, default: null },
      suspicious_indicators: { type: [String], default: [] },
      legitimate_indicators: { type: [String], default: [] },
      reasoning_summary: { type: String, default: '' },
      recommended_action: { type: String, default: '' },
      model: { type: String, default: null },
    },
    // Filled when an analyst reviews the result.
    reviewed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewed_at: { type: Date, default: null },
    review_note: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);
schema.index({ user_id: 1, createdAt: -1 });
schema.index({ normalized_url: 1, reviewed_at: -1 });
schema.index({ threat_level: 1 });

export default mongoose.model('ThreatAnalysis', schema);
