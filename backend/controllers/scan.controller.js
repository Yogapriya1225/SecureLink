
const URLSubmission = require("../models/urlSubmission.model");
const URLScan = require("../models/urlScan.model");
const ThreatAnalysis = require("../models/threatAnalysis.model");
const scanURL = require("../services/scanner.service");

exports.scanSubmission = async (req, res, next) => {
    const startTime = Date.now();

    try {
        const submission = await URLSubmission.findOne({
            _id: req.params.submission_id,
            user_id: req.user._id
        });

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "URL submission not found"
            });
        }

        submission.status = "scanning";
        await submission.save();

        const scan = await URLScan.create({
            submission_id: submission._id,
            scan_status: "pending",
            scan_type: "rule_based"
        });

        try {
            const result = await scanURL(submission.normalized_url);

            const threat = await ThreatAnalysis.create({
                url_scan_id: scan._id,
                threat_level: result.threat_level,
                threat_score: result.threat_score,
                detected_indicators: result.detected_indicators,
                analysis_summary: result.analysis_summary,
                detection_method: "rule_based"
            });

            scan.scan_status = "completed";
            scan.scanned_at = new Date();
            scan.scan_duration = Date.now() - startTime;
            await scan.save();

            submission.status = "completed";
            await submission.save();

            return res.status(201).json({
                success: true,
                message: "URL scan completed",
                scan,
                threat
            });
        } catch (scanError) {
            scan.scan_status = "failed";
            scan.scanned_at = new Date();
            scan.scan_duration = Date.now() - startTime;
            await scan.save();

            submission.status = "failed";
            await submission.save();

            throw scanError;
        }
    } catch (error) {
        next(error);
    }
};

exports.getScans = async (req, res, next) => {
    try {
        const submissions = await URLSubmission.find({
            user_id: req.user._id
        }).select("_id");

        const submissionIds = submissions.map((item) => item._id);

        const scans = await URLScan.find({
            submission_id: { $in: submissionIds }
        })
            .populate("submission_id", "original_url status")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            scans
        });
    } catch (error) {
        next(error);
    }
};

exports.getScanById = async (req, res, next) => {
    try {
        const scan = await URLScan.findById(req.params.id)
            .populate("submission_id", "user_id original_url normalized_url");

        if (!scan || !scan.submission_id ||
            String(scan.submission_id.user_id) !== String(req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Scan not found"
            });
        }

        const threat = await ThreatAnalysis.findOne({
            url_scan_id: scan._id
        }).populate("reviewed_by", "name email");

        res.json({
            success: true,
            scan,
            threat
        });
    } catch (error) {
        next(error);
    }
};
