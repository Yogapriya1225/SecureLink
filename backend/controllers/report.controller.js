
const SecurityReport = require("../models/securityReport.model");
const ThreatAnalysis = require("../models/threatAnalysis.model");
const URLScan = require("../models/urlScan.model");
const generatePDF = require("../utils/generatePdf");

exports.createReport = async (req, res, next) => {
    try {
        const { threat_analysis_id, report_title } = req.body;

        if (!threat_analysis_id || !report_title) {
            return res.status(400).json({
                success: false,
                message: "Threat analysis ID and report title are required"
            });
        }

        const threat = await ThreatAnalysis.findById(threat_analysis_id)
            .populate({
                path: "url_scan_id",
                populate: {
                    path: "submission_id",
                    select: "user_id original_url normalized_url"
                }
            });

        if (!threat || !threat.url_scan_id?.submission_id ||
            String(threat.url_scan_id.submission_id.user_id) !== String(req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Threat analysis not found"
            });
        }

        const content = {
            report_title,
            generated_for: req.user.name,
            generated_at: new Date().toISOString(),
            original_url: threat.url_scan_id.submission_id.original_url,
            threat_level: threat.threat_level,
            threat_score: threat.threat_score,
            detected_indicators: threat.detected_indicators,
            analysis_summary: threat.analysis_summary,
            detection_method: threat.detection_method
        };

        const report = await SecurityReport.create({
            user_id: req.user._id,
            threat_analysis_id: threat._id,
            report_title,
            report_content: JSON.stringify(content, null, 2),
            report_type: "PDF"
        });

        res.status(201).json({
            success: true,
            message: "Security report created",
            report
        });
    } catch (error) {
        next(error);
    }
};

exports.getReports = async (req, res, next) => {
    try {
        const reports = await SecurityReport.find({
            user_id: req.user._id
        })
            .populate("threat_analysis_id")
            .sort({ generated_at: -1 });

        res.json({
            success: true,
            reports
        });
    } catch (error) {
        next(error);
    }
};

exports.getReportById = async (req, res, next) => {
    try {
        const report = await SecurityReport.findOne({
            _id: req.params.id,
            user_id: req.user._id
        }).populate("threat_analysis_id");

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        res.json({
            success: true,
            report
        });
    } catch (error) {
        next(error);
    }
};

exports.downloadReport = async (req, res, next) => {
    try {
        const report = await SecurityReport.findOne({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        const content = JSON.parse(report.report_content);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="securelink-report-${report._id}.pdf"`
        );

        await generatePDF(content, res);
    } catch (error) {
        if (res.headersSent) return;
        next(error);
    }
};

exports.deleteReport = async (req, res, next) => {
    try {
        const report = await SecurityReport.findOneAndDelete({
            _id: req.params.id,
            user_id: req.user._id
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found"
            });
        }

        res.json({
            success: true,
            message: "Security report deleted"
        });
    } catch (error) {
        next(error);
    }
};
