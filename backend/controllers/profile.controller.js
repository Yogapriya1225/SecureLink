
const UserProfile = require("../models/userProfile.model");
const cloudinary = require("../config/cloudinary");

exports.getProfile = async (req, res, next) => {
    try {
        const profile = await UserProfile.findOne({
            user_id: req.user._id
        }).populate("user_id", "name email role");

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Profile not found"
            });
        }

        res.json({
            success: true,
            profile
        });
    } catch (error) {
        next(error);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const allowedFields = ["phone", "organization", "designation"];
        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const profile = await UserProfile.findOneAndUpdate(
            { user_id: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        ).populate("user_id", "name email role");

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Profile not found"
            });
        }

        res.json({
            success: true,
            message: "Profile updated successfully",
            profile
        });
    } catch (error) {
        next(error);
    }
};

exports.uploadProfileImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "securelink/profiles",
            resource_type: "image"
        });

        const profile = await UserProfile.findOneAndUpdate(
            { user_id: req.user._id },
            { profile_image: result.secure_url },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: "Profile image uploaded successfully",
            profile
        });
    } catch (error) {
        next(error);
    }
};
