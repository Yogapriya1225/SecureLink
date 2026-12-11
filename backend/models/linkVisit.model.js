
const mongoose = require("mongoose");

const linkVisitSchema = new mongoose.Schema(
    {
        short_link_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ShortLink",
            required: true
        },

        visited_at: {
            type: Date,
            default: Date.now
        },

        referrer: {
            type: String,
            default: "Direct"
        },

        device_type: {
            type: String,
            enum: ["Mobile", "Desktop", "Tablet", "Unknown"],
            default: "Unknown"
        },

        browser: {
            type: String,
            default: "Unknown"
        },

        country: {
            type: String,
            default: "Unknown"
        }
    },
    {
        timestamps: true
    }
);

linkVisitSchema.index({ short_link_id: 1, visited_at: -1 });

module.exports = mongoose.model("LinkVisit", linkVisitSchema);
