
const ShortLink = require("../models/shortLink.model");
const URLSubmission = require("../models/urlSubmission.model");
const LinkVisit = require("../models/linkVisit.model");
const { validateUrl } = require("../utils/validateUrl");
const generateShortCode = require("../utils/generateShortCode");
const { recordVisit } = require("../services/analytics.service");

exports.createShortLink = async (req, res, next) => {
    try {
        const { original_url, submission_id, custom_code, expires_at } = req.body;

        if (!validateUrl(original_url || "")) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid HTTP or HTTPS URL"
            });
        }

        if (submission_id) {
            const submission = await URLSubmission.findOne({
                _id: submission_id,
                user_id: req.user._id
            });

            if (!submission) {
                return res.status(404).json({
                    success: false,
                    message: "URL submission not found"
                });
            }
        }

        let expiryDate = null;

        if (expires_at) {
            expiryDate = new Date(expires_at);

            if (Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Expiry date must be a valid future date"
                });
            }
        }

        const code = custom_code || generateShortCode();

        if (!/^[a-zA-Z0-9_-]{4,30}$/.test(code)) {
            return res.status(400).json({
                success: false,
                message: "Short code must be 4-30 letters, numbers, hyphens or underscores"
            });
        }

        const existing = await ShortLink.findOne({ short_code: code });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Short code already exists"
            });
        }

        const shortLink = await ShortLink.create({
            user_id: req.user._id,
            submission_id: submission_id || null,
            original_url,
            short_code: code,
            expires_at: expiryDate
        });

        res.status(201).json({
            success: true,
            message: "Short link created successfully",
            shortLink,
            short_url: `${process.env.SHORT_URL_BASE}/s/${code}`
        });
    } catch (error) {
        next(error);
    }
};

exports.getShortLinks = async (req, res, next) => {
    try {
        const links = await ShortLink.find({
            user_id: req.user._id
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            links
        });
    } catch (error) {
        next(error);
    }
};

exports.getShortLinkById = async (req, res, next) => {
    try {
        const link = await ShortLink.findOne({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!link) {
            return res.status(404).json({
                success: false,
                message: "Short link not found"
            });
        }

        res.json({
            success: true,
            link
        });
    } catch (error) {
        next(error);
    }
};

exports.updateShortLink = async (req, res, next) => {
    try {
        const allowed = ["is_active", "expires_at"];
        const updates = {};

        for (const field of allowed) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.expires_at !== undefined && updates.expires_at !== null) {
            const expiry = new Date(updates.expires_at);

            if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Expiry date must be in the future"
                });
            }

            updates.expires_at = expiry;
        }

        if (updates.is_active !== undefined &&
            typeof updates.is_active !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "is_active must be true or false"
            });
        }

        const link = await ShortLink.findOneAndUpdate(
            {
                _id: req.params.id,
                user_id: req.user._id
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!link) {
            return res.status(404).json({
                success: false,
                message: "Short link not found"
            });
        }

        res.json({
            success: true,
            message: "Short link updated",
            link
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteShortLink = async (req, res, next) => {
    try {
        const link = await ShortLink.findOneAndDelete({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!link) {
            return res.status(404).json({
                success: false,
                message: "Short link not found"
            });
        }

        await LinkVisit.deleteMany({ short_link_id: link._id });

        res.json({
            success: true,
            message: "Short link deleted"
        });
    } catch (error) {
        next(error);
    }
};

exports.redirectShortLink = async (req, res, next) => {
    try {
        const link = await ShortLink.findOne({
            short_code: req.params.short_code
        });

        if (!link || !link.is_active) {
            return res.status(404).send("Short link is unavailable");
        }

        if (link.expires_at && link.expires_at <= new Date()) {
            return res.status(410).send("Short link has expired");
        }

        await recordVisit(link, req);

        return res.redirect(302, link.original_url);
    } catch (error) {
        next(error);
    }
};
