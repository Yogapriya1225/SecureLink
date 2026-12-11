
const express = require("express");
const router = express.Router();

const {
    scanSubmission,
    getScans,
    getScanById
} = require("../controllers/scan.controller");

const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.post("/:submission_id", scanSubmission);
router.get("/", getScans);
router.get("/:id", getScanById);

module.exports = router;
