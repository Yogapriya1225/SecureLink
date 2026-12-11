
const mongoose = require("mongoose");

const urlSubmissionSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        original_url: {
            type: String,
            required: true,
            trim: true
        },
        normalized_url: {
            type: String,
            required: true,
            trim: true
        },
        submission_type: {
            type: String,
            enum: ["manual", "report"],
            default: "manual"
        },
        status: {
            type: String,
            enum: ["pending", "scanning", "completed", "failed"],
            default: "pending"
        },
        submitted_at: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

urlSubmissionSchema.index({ user_id: 1, submitted_at: -1 });

module.exports = mongoose.model("URLSubmission", urlSubmissionSchema);
