
const express = require("express");
const router = express.Router();

const {
    createURL,
    getURLs,
    getURLById,
    updateURL,
    deleteURL
} = require("../controllers/url.controller");

const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.post("/", createURL);
router.get("/", getURLs);
router.get("/:id", getURLById);
router.put("/:id", updateURL);
router.delete("/:id", deleteURL);

module.exports = router;
