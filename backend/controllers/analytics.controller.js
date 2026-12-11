
const ShortLink = require("../models/shortLink.model");
const LinkVisit = require("../models/linkVisit.model");
const { getLinkAnalytics } = require("../services/analytics.service");

exports.getAnalytics = async (req, res, next) => {
    try {
        const link = await ShortLink.findOne({
            _id: req.params.short_link_id,
            user_id: req.user._id
        });

        if (!link) {
            return res.status(404).json({
                success: false,
                message: "Short link not found"
            });
        }

        const { from, to } = req.query;
        const analytics = await getLinkAnalytics(link._id, from, to);

        res.json({
            success: true,
            analytics
        });
    } catch (error) {
        next(error);
    }
};

exports.getPopularLinks = async (req, res, next) => {
    try {
        const links = await ShortLink.find({
            user_id: req.user._id
        })
            .sort({ click_count: -1 })
            .limit(10)
            .select("original_url short_code click_count createdAt");

        res.json({
            success: true,
            popular_links: links
        });
    } catch (error) {
        next(error);
    }
};

exports.getVisitHistory = async (req, res, next) => {
    try {
        const link = await ShortLink.findOne({
            _id: req.params.short_link_id,
            user_id: req.user._id
        });

        if (!link) {
            return res.status(404).json({
                success: false,
                message: "Short link not found"
            });
        }

        const visits = await LinkVisit.find({
            short_link_id: link._id
        }).sort({ visited_at: -1 }).limit(100);

        res.json({
            success: true,
            visits
        });
    } catch (error) {
        next(error);
    }
};
