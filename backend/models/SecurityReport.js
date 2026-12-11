import mongoose from 'mongoose';

export const REPORT_TYPES = ['summary', 'detailed'];

const schema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    threat_analysis_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ThreatAnalysis', required: true, index: true },
    report_title: { type: String, required: true, maxlength: 150 },
    report_content: { type: String, required: true },
    report_type: { type: String, enum: REPORT_TYPES, default: 'detailed' },
    report_file_url: { type: String, required: true },
    report_file_id: { type: String, required: true },
    generated_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
schema.index({ user_id: 1, createdAt: -1 });

export default mongoose.model('SecurityReport', schema);
