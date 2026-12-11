
const express = require("express");
const router = express.Router();

const {
    createShortLink,
    getShortLinks,
    getShortLinkById,
    updateShortLink,
    deleteShortLink
} = require("../controllers/shortLink.controller");

const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.post("/", createShortLink);
router.get("/", getShortLinks);
router.get("/:id", getShortLinkById);
router.patch("/:id", updateShortLink);
router.delete("/:id", deleteShortLink);

module.exports = router;
