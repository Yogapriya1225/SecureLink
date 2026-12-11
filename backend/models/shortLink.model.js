
const mongoose = require("mongoose");

const shortLinkSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        submission_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "URLSubmission",
            default: null
        },

        original_url: {
            type: String,
            required: true
        },

        short_code: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        click_count: {
            type: Number,
            default: 0,
            min: 0
        },

        expires_at: {
            type: Date,
            default: null
        },

        is_active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

shortLinkSchema.index({ user_id: 1, createdAt: -1 });

module.exports = mongoose.model("ShortLink", shortLinkSchema);
