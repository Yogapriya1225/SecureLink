
const mongoose = require("mongoose");

const securityReportSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        threat_analysis_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ThreatAnalysis",
            required: true
        },

        report_title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        report_content: {
            type: String,
            default: ""
        },

        report_type: {
            type: String,
            enum: ["PDF", "JSON"],
            default: "PDF"
        },

        report_file_url: {
            type: String,
            default: ""
        },

        generated_at: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

securityReportSchema.index({ user_id: 1, generated_at: -1 });

module.exports = mongoose.model("SecurityReport", securityReportSchema);
