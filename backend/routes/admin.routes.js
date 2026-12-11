
const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    updateUserRole,
    updateUserStatus,
    getAllSubmissions,
    getSuspiciousURLs,
    getDashboardStats
} = require("../controllers/admin.controller");

const { protect } = require("../middlewares/auth.middleware");
const { allowRoles } = require("../middlewares/role.middleware");

router.use(protect);
router.use(allowRoles("admin"));

router.get("/stats", getDashboardStats);
router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);
router.get("/submissions", getAllSubmissions);
router.get("/suspicious-urls", getSuspiciousURLs);

module.exports = router;
