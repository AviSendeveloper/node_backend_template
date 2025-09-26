const app = require("./src/app");
const logger = require("./src/config/logger");
const { sequelize } = require("./src/models");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

// Database connection
const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Database connection established successfully");

    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true });
      logger.info("Database synchronized");
    }
  } catch (error) {
    logger.error("Unable to connect to database:", error);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  try {
    await connectDatabase();

    const server = app.listen(PORT, HOST, () => {
      logger.info(`Server running on http://${HOST}:${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
    });

    // Graceful shutdown
    process.on("SIGTERM", () => {
      logger.info("SIGTERM received. Shutting down gracefully");
      server.close(() => {
        logger.info("Process terminated");
        process.exit(0);
      });
    });

    process.on("SIGINT", () => {
      logger.info("SIGINT received. Shutting down gracefully");
      server.close(() => {
        logger.info("Process terminated");
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
