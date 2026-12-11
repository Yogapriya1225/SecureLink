
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

const app = express();

// Import routes
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const urlRoutes = require("./routes/url.routes");
const scanRoutes = require("./routes/scan.routes");
const threatRoutes = require("./routes/threat.routes");
const shortLinkRoutes = require("./routes/shortLink.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const reportRoutes = require("./routes/report.routes");
const adminRoutes = require("./routes/admin.routes");

// Import controllers and middleware
const { redirectShortLink } = require("./controllers/shortLink.controller");
const logger = require("./middlewares/logger.middleware");
const errorHandler = require("./middlewares/error.middleware");

// Security middleware
app.use(helmet());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    })
);

// Request parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// Request logging
app.use(logger);

// NoSQL injection protection
app.use(mongoSanitize());

// API rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// Backend health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SecureLink API is running"
    });
});

// Public short-link redirect
app.get("/s/:short_code", redirectShortLink);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/urls", urlRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/threats", threatRoutes);
app.use("/api/short-links", shortLinkRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;
