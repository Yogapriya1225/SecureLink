
const User = require("../models/user.model");
const URLSubmission = require("../models/urlSubmission.model");
const URLScan = require("../models/urlScan.model");
const ThreatAnalysis = require("../models/threatAnalysis.model");
const ShortLink = require("../models/shortLink.model");
const LinkVisit = require("../models/linkVisit.model");

exports.getAllUsers = async (req, res, next) => {
    try {
        const {
            search = "",
            role,
            page = 1,
            limit = 10
        } = req.query;

        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

        const filter = {};

        if (role) {
            if (!["user", "analyst", "admin"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role"
                });
            }
            filter.role = role;
        }

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),
            User.countDocuments(filter)
        ]);

        res.json({
            success: true,
            users,
            pagination: {
                total,
                page: pageNumber,
                limit: pageSize,
                pages: Math.ceil(total / pageSize)
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;

        if (!["user", "analyst", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        if (String(req.params.id) === String(req.user._id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.json({
            success: true,
            message: "User role updated",
            user
        });
    } catch (error) {
        next(error);
    }
};

exports.updateUserStatus = async (req, res, next) => {
    try {
        const { is_active } = req.body;

        if (typeof is_active !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "is_active must be true or false"
            });
        }

        if (String(req.params.id) === String(req.user._id) && !is_active) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { is_active },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.json({
            success: true,
            message: "User status updated",
            user
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllSubmissions = async (req, res, next) => {
    try {
        const submissions = await URLSubmission.find()
            .populate("user_id", "name email role")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            submissions
        });
    } catch (error) {
        next(error);
    }
};

exports.getSuspiciousURLs = async (req, res, next) => {
    try {
        const threats = await ThreatAnalysis.find({
            threat_level: { $in: ["Suspicious", "Malicious"] }
        })
            .populate({
                path: "url_scan_id",
                populate: {
                    path: "submission_id",
                    populate: {
                        path: "user_id",
                        select: "name email"
                    }
                }
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            threats
        });
    } catch (error) {
        next(error);
    }
};

exports.getDashboardStats = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalSubmissions,
            totalScans,
            suspiciousURLs,
            totalShortLinks,
            totalVisits
        ] = await Promise.all([
            User.countDocuments(),
            URLSubmission.countDocuments(),
            URLScan.countDocuments(),
            ThreatAnalysis.countDocuments({
                threat_level: { $in: ["Suspicious", "Malicious"] }
            }),
            ShortLink.countDocuments(),
            LinkVisit.countDocuments()
        ]);

        res.json({
            success: true,
            statistics: {
                totalUsers,
                totalSubmissions,
                totalScans,
                suspiciousURLs,
                totalShortLinks,
                totalVisits
            }
        });
    } catch (error) {
        next(error);
    }
};
