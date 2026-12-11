
const ThreatAnalysis = require("../models/threatAnalysis.model");
const URLScan = require("../models/urlScan.model");
const URLSubmission = require("../models/urlSubmission.model");

exports.getThreats = async (req, res, next) => {
    try {
        let filter = {};

        if (req.user.role === "user") {
            const submissions = await URLSubmission.find({
                user_id: req.user._id
            }).select("_id");

            const submissionIds = submissions.map((item) => item._id);

            const scans = await URLScan.find({
                submission_id: { $in: submissionIds }
            }).select("_id");

            filter.url_scan_id = {
                $in: scans.map((item) => item._id)
            };
        }

        if (req.query.threat_level) {
            filter.threat_level = req.query.threat_level;
        }

        const threats = await ThreatAnalysis.find(filter)
            .populate("reviewed_by", "name email")
            .populate({
                path: "url_scan_id",
                populate: {
                    path: "submission_id",
                    select: "original_url status user_id"
                }
            })
            .sort({ createdAt: -1 });

        const visibleThreats = threats.filter((threat) => {
            if (req.user.role !== "user") return true;

            return threat.url_scan_id?.submission_id?.user_id &&
                String(threat.url_scan_id.submission_id.user_id) ===
                String(req.user._id);
        });

        res.json({
            success: true,
            threats: visibleThreats
        });
    } catch (error) {
        next(error);
    }
};

exports.getThreatById = async (req, res, next) => {
    try {
        const threat = await ThreatAnalysis.findById(req.params.id)
            .populate("reviewed_by", "name email")
            .populate({
                path: "url_scan_id",
                populate: {
                    path: "submission_id",
                    select: "original_url user_id"
                }
            });

        if (!threat) {
            return res.status(404).json({
                success: false,
                message: "Threat record not found"
            });
        }

        const submission = threat.url_scan_id?.submission_id;

        if (
            req.user.role === "user" &&
            (!submission || String(submission.user_id) !== String(req.user._id))
        ) {
            return res.status(404).json({
                success: false,
                message: "Threat record not found"
            });
        }

        res.json({
            success: true,
            threat
        });
    } catch (error) {
        next(error);
    }
};

exports.updateThreat = async (req, res, next) => {
    try {
        const { threat_level, threat_score, detected_indicators, analysis_summary } = req.body;

        const updates = {};

        if (threat_level !== undefined) {
            if (!["Safe", "Suspicious", "Malicious"].includes(threat_level)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid threat classification"
                });
            }
            updates.threat_level = threat_level;
        }

        if (threat_score !== undefined) {
            const score = Number(threat_score);

            if (!Number.isFinite(score) || score < 0 || score > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Threat score must be between 0 and 100"
                });
            }

            updates.threat_score = score;
        }

        if (detected_indicators !== undefined) {
            if (!Array.isArray(detected_indicators) ||
                !detected_indicators.every((item) => typeof item === "string")) {
                return res.status(400).json({
                    success: false,
                    message: "Indicators must be an array of strings"
                });
            }
            updates.detected_indicators = detected_indicators;
        }

        if (analysis_summary !== undefined) {
            updates.analysis_summary = String(analysis_summary);
        }

        updates.detection_method = "analyst_review";
        updates.reviewed_by = req.user._id;
        updates.reviewed_at = new Date();

        const threat = await ThreatAnalysis.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!threat) {
            return res.status(404).json({
                success: false,
                message: "Threat record not found"
            });
        }

        res.json({
            success: true,
            message: "Threat classification updated",
            threat
        });
    } catch (error) {
        next(error);
    }
};
