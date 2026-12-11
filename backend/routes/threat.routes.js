
const express = require("express");
const router = express.Router();

const {
    getThreats,
    getThreatById,
    updateThreat
} = require("../controllers/threat.controller");

const { protect } = require("../middlewares/auth.middleware");
const { allowRoles } = require("../middlewares/role.middleware");

router.use(protect);

router.get("/", getThreats);
router.get("/:id", getThreatById);
router.patch(
    "/:id",
    allowRoles("analyst", "admin"),
    updateThreat
);

module.exports = router;
