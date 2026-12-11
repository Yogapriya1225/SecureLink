
const express = require("express");
const router = express.Router();

const {
    getAnalytics,
    getPopularLinks,
    getVisitHistory
} = require("../controllers/analytics.controller");

const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.get("/popular", getPopularLinks);
router.get("/:short_link_id", getAnalytics);
router.get("/:short_link_id/visits", getVisitHistory);

module.exports = router;
