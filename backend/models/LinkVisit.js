// No IP address is stored.
import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    short_link_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShortLink', required: true },
    visited_at: { type: Date, default: Date.now },
    referrer: { type: String, default: null },
    device_type: { type: String, default: null },
    browser: { type: String, default: null },
    country: { type: String, default: null },
  },
  { timestamps: true }
);
schema.index({ short_link_id: 1, visited_at: -1 });

export default mongoose.model('LinkVisit', schema);
