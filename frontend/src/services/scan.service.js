
import api from "./api";

const scanURL = async (submissionId) => {
    const response = await api.post(`/scans/${submissionId}`);
    return response.data;
};

const getScans = async () => {
    const response = await api.get("/scans");
    return response.data;
};

const getScanById = async (id) => {
    const response = await api.get(`/scans/${id}`);
    return response.data;
};

const scanService = {
    scanURL,
    getScans,
    getScanById
};

export default scanService;
