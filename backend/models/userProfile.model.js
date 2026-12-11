
const mongoose = require("mongoose");

const userProfileSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        profile_image: {
            type: String,
            default: ""
        },
        phone: {
            type: String,
            trim: true,
            default: ""
        },
        organization: {
            type: String,
            trim: true,
            default: ""
        },
        designation: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("UserProfile", userProfileSchema);
