
const express = require("express");
const router = express.Router();

const {
    createReport,
    getReports,
    getReportById,
    downloadReport,
    deleteReport
} = require("../controllers/report.controller");

const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.post("/", createReport);
router.get("/", getReports);
router.get("/:id/download", downloadReport);
router.get("/:id", getReportById);
router.delete("/:id", deleteReport);

module.exports = router;
