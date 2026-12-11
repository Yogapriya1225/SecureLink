
const URLSubmission = require("../models/urlSubmission.model");
const URLScan = require("../models/urlScan.model");
const ThreatAnalysis = require("../models/threatAnalysis.model");
const ShortLink = require("../models/shortLink.model");
const { validateUrl, normalizeUrl } = require("../utils/validateUrl");

exports.createURL = async (req, res, next) => {
    try {
        const { original_url } = req.body;

        if (!validateUrl(original_url || "")) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid HTTP or HTTPS URL"
            });
        }

        const submission = await URLSubmission.create({
            user_id: req.user._id,
            original_url: original_url.trim(),
            normalized_url: normalizeUrl(original_url),
            submission_type: "manual"
        });

        res.status(201).json({
            success: true,
            message: "URL submitted successfully",
            submission
        });
    } catch (error) {
        next(error);
    }
};

exports.getURLs = async (req, res, next) => {
    try {
        const {
            search = "",
            status,
            page = 1,
            limit = 10
        } = req.query;

        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

        const filter = { user_id: req.user._id };

        if (status) filter.status = status;

        if (search) {
            filter.original_url = {
                $regex: search,
                $options: "i"
            };
        }

        const [submissions, total] = await Promise.all([
            URLSubmission.find(filter)
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),
            URLSubmission.countDocuments(filter)
        ]);

        res.json({
            success: true,
            submissions,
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

exports.getURLById = async (req, res, next) => {
    try {
        const submission = await URLSubmission.findOne({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "URL submission not found"
            });
        }

        const scans = await URLScan.find({
            submission_id: submission._id
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            submission,
            scans
        });
    } catch (error) {
        next(error);
    }
};

exports.updateURL = async (req, res, next) => {
    try {
        const { original_url } = req.body;

        if (!original_url || !validateUrl(original_url)) {
            return res.status(400).json({
                success: false,
                message: "A valid URL is required"
            });
        }

        const submission = await URLSubmission.findOneAndUpdate(
            {
                _id: req.params.id,
                user_id: req.user._id
            },
            {
                original_url: original_url.trim(),
                normalized_url: normalizeUrl(original_url),
                status: "pending"
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "URL submission not found"
            });
        }

        res.json({
            success: true,
            message: "URL updated successfully",
            submission
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteURL = async (req, res, next) => {
    try {
        const submission = await URLSubmission.findOne({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "URL submission not found"
            });
        }

        const scans = await URLScan.find({
            submission_id: submission._id
        }).select("_id");

        const scanIds = scans.map((scan) => scan._id);

        await ThreatAnalysis.deleteMany({
            url_scan_id: { $in: scanIds }
        });

        await URLScan.deleteMany({
            submission_id: submission._id
        });

        await ShortLink.deleteMany({
            submission_id: submission._id,
            user_id: req.user._id
        });

        await submission.deleteOne();

        res.json({
            success: true,
            message: "URL submission and related scan records deleted"
        });
    } catch (error) {
        next(error);
    }
};
