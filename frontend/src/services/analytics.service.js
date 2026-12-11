
import api from "./api";

const getAnalytics = async (shortLinkId, params = {}) => {
    const response = await api.get(`/analytics/${shortLinkId}`, {
        params
    });

    return response.data;
};

const getPopularLinks = async () => {
    const response = await api.get("/analytics/popular");
    return response.data;
};

const getVisitHistory = async (shortLinkId) => {
    const response = await api.get(
        `/analytics/${shortLinkId}/visits`
    );

    return response.data;
};

const analyticsService = {
    getAnalytics,
    getPopularLinks,
    getVisitHistory
};

export default analyticsService;
