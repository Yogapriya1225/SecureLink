
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in the .env file");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing in the .env file");
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(`SecureLink server running on http://localhost:${PORT}`);
            console.log("Environment:", process.env.NODE_ENV || "development");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
