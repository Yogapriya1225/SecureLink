
const ShortLink = require("../models/shortLink.model");
const generateShortCode = require("../utils/generateShortCode");

const createUniqueShortCode = async () => {
    let shortCode;
    let exists = true;

    while (exists) {
        shortCode = generateShortCode();
        exists = await ShortLink.exists({ short_code: shortCode });
    }

    return shortCode;
};

const findActiveShortLink = async (shortCode) => {
    const link = await ShortLink.findOne({
        short_code: shortCode,
        is_active: true
    });

    if (!link) {
        return null;
    }

    if (link.expires_at && link.expires_at <= new Date()) {
        return null;
    }

    return link;
};

module.exports = {
    createUniqueShortCode,
    findActiveShortLink
};
