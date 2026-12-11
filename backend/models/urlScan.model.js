
const mongoose = require("mongoose");

const urlScanSchema = new mongoose.Schema(
    {
        submission_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "URLSubmission",
            required: true
        },
        scan_status: {
            type: String,
            enum: ["pending", "completed", "failed"],
            default: "pending"
        },
        scan_type: {
            type: String,
            enum: ["rule_based", "external_api", "machine_learning"],
            default: "rule_based"
        },
        scanned_at: {
            type: Date,
            default: null
        },
        scan_duration: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    { timestamps: true }
);

urlScanSchema.index({ submission_id: 1, scanned_at: -1 });

module.exports = mongoose.model("URLScan", urlScanSchema);
