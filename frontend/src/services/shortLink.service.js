
import api from "./api";

const createShortLink = async (linkData) => {
    const response = await api.post("/short-links", linkData);
    return response.data;
};

const getShortLinks = async () => {
    const response = await api.get("/short-links");
    return response.data;
};

const getShortLinkById = async (id) => {
    const response = await api.get(`/short-links/${id}`);
    return response.data;
};

const updateShortLink = async (id, linkData) => {
    const response = await api.patch(`/short-links/${id}`, linkData);
    return response.data;
};

const deleteShortLink = async (id) => {
    const response = await api.delete(`/short-links/${id}`);
    return response.data;
};

const shortLinkService = {
    createShortLink,
    getShortLinks,
    getShortLinkById,
    updateShortLink,
    deleteShortLink
};

export default shortLinkService;
