
const express = require("express");
const router = express.Router();

const {
    getProfile,
    updateProfile,
    uploadProfileImage
} = require("../controllers/profile.controller");

const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

router.use(protect);

router.get("/", getProfile);
router.put("/", updateProfile);
router.post("/image", upload.single("profile_image"), uploadProfileImage);

module.exports = router;
