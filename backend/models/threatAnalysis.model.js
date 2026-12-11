
const mongoose = require("mongoose");

const threatAnalysisSchema = new mongoose.Schema(
    {
        url_scan_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "URLScan",
            required: true
        },

        threat_level: {
            type: String,
            enum: ["Safe", "Suspicious", "Malicious"],
            required: true
        },

        threat_score: {
            type: Number,
            min: 0,
            max: 100,
            required: true
        },

        detected_indicators: {
            type: [String],
            default: []
        },

        analysis_summary: {
            type: String,
            default: ""
        },

        detection_method: {
            type: String,
            enum: ["rule_based", "external_api", "machine_learning", "analyst_review"],
            default: "rule_based"
        },

        reviewed_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewed_at: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

threatAnalysisSchema.index({ url_scan_id: 1 });

module.exports = mongoose.model("ThreatAnalysis", threatAnalysisSchema);
