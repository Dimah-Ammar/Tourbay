require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

let isConnected = false;

const handler = async(req, res) => {
    try {
        if (!isConnected) {
            await connectDB();
            isConnected = true;
        }

        return app(req, res);
    } catch (error) {
        console.error("Server startup failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server connection failed"
        });
    }
};

module.exports = handler;

if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    connectDB()
        .then(() => {
            isConnected = true;

            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        });
}