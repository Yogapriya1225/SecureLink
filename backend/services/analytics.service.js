
const LinkVisit = require("../models/linkVisit.model");
const ShortLink = require("../models/shortLink.model");

const getDeviceType = (userAgent = "") => {
    const agent = userAgent.toLowerCase();

    if (/ipad|tablet/.test(agent)) return "Tablet";
    if (/mobile|android|iphone/.test(agent)) return "Mobile";

    if (agent) return "Desktop";

    return "Unknown";
};

const getBrowser = (userAgent = "") => {
    if (/edg\//i.test(userAgent)) return "Edge";
    if (/chrome\//i.test(userAgent)) return "Chrome";
    if (/firefox\//i.test(userAgent)) return "Firefox";
    if (/safari\//i.test(userAgent) && !/chrome\//i.test(userAgent)) {
        return "Safari";
    }

    return "Unknown";
};

const recordVisit = async (link, req) => {
    const userAgent = req.get("user-agent") || "";

    await Promise.all([
        LinkVisit.create({
            short_link_id: link._id,
            visited_at: new Date(),
            referrer: req.get("referer") || "Direct",
            device_type: getDeviceType(userAgent),
            browser: getBrowser(userAgent),
            country: "Unknown"
        }),
        ShortLink.updateOne(
            { _id: link._id },
            { $inc: { click_count: 1 } }
        )
    ]);
};

const getLinkAnalytics = async (shortLinkId, from, to) => {
    const filter = {
        short_link_id: shortLinkId
    };

    if (from || to) {
        filter.visited_at = {};

        if (from) {
            const fromDate = new Date(from);
            if (Number.isNaN(fromDate.getTime())) {
                throw new Error("Invalid from date");
            }
            filter.visited_at.$gte = fromDate;
        }

        if (to) {
            const toDate = new Date(to);
            if (Number.isNaN(toDate.getTime())) {
                throw new Error("Invalid to date");
            }
            toDate.setHours(23, 59, 59, 999);
            filter.visited_at.$lte = toDate;
        }
    }

    const [
        totalVisits,
        deviceStats,
        browserStats,
        recentVisits
    ] = await Promise.all([
        LinkVisit.countDocuments(filter),

        LinkVisit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$device_type",
                    count: { $sum: 1 }
                }
            }
        ]),

        LinkVisit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$browser",
                    count: { $sum: 1 }
                }
            }
        ]),

        LinkVisit.find(filter)
            .sort({ visited_at: -1 })
            .limit(100)
    ]);

    return {
        total_visits: totalVisits,
        device_statistics: deviceStats,
        browser_statistics: browserStats,
        recent_visits: recentVisits
    };
};

module.exports = {
    recordVisit,
    getLinkAnalytics
};
