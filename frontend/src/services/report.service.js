
import api from "./api";

const createReport = async (reportData) => {
    const response = await api.post("/reports", reportData);
    return response.data;
};

const getReports = async () => {
    const response = await api.get("/reports");
    return response.data;
};

const getReportById = async (id) => {
    const response = await api.get(`/reports/${id}`);
    return response.data;
};

const downloadReport = async (id) => {
    const response = await api.get(`/reports/${id}/download`, {
        responseType: "blob"
    });

    return response.data;
};

const deleteReport = async (id) => {
    const response = await api.delete(`/reports/${id}`);
    return response.data;
};

const reportService = {
    createReport,
    getReports,
    getReportById,
    downloadReport,
    deleteReport
};

export default reportService;
