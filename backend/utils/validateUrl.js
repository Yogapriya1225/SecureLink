
const validateUrl = (value) => {
    try {
        if (typeof value !== "string" || !value.trim()) {
            return false;
        }

        const parsedURL = new URL(value.trim());

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
            return false;
        }

        if (!parsedURL.hostname) {
            return false;
        }

        if (parsedURL.username || parsedURL.password) {
            return false;
        }

        return true;
    } catch {
        return false;
    }
};

const normalizeUrl = (value) => {
    const parsedURL = new URL(value.trim());

    parsedURL.hash = "";

    return parsedURL.toString();
};

module.exports = {
    validateUrl,
    normalizeUrl
};
