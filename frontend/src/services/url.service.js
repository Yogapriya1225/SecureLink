
import api from "./api";

const submitURL = async (urlData) => {
    const response = await api.post("/urls", urlData);
    return response.data;
};

const getURLs = async (params = {}) => {
    const response = await api.get("/urls", { params });
    return response.data;
};

const getURLById = async (id) => {
    const response = await api.get(`/urls/${id}`);
    return response.data;
};

const updateURL = async (id, urlData) => {
    const response = await api.put(`/urls/${id}`, urlData);
    return response.data;
};

const deleteURL = async (id) => {
    const response = await api.delete(`/urls/${id}`);
    return response.data;
};

const urlService = {
    submitURL,
    getURLs,
    getURLById,
    updateURL,
    deleteURL
};

export default urlService;
