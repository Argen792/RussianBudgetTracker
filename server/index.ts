import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

/**
 * @fileoverview This is the main entry point for the server.
 * It sets up the express app, middleware, and routes.
 * It also starts the server on port 5000.
 */

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

/**
 * Middleware to log API requests and responses.
 * It logs the method, path, status code, and duration of each request to the API.
 * It also logs the response body if it's a JSON response.
 * @param {Request} req - The express request object.
 * @param {Response} res - The express response object.
 * @param {NextFunction} next - The next middleware function.
 */
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

/**
 * The main async function that starts the server.
 * It registers the routes, sets up error handling, and configures Vite for development.
 * It also starts the server on port 5000.
 */
(async () => {
  const server = await registerRoutes(app);

  /**
   * Error handling middleware.
   * It catches any errors that occur in the routes and sends a JSON response with the error message.
   * @param {any} err - The error object.
   * @param {Request} _req - The express request object.
   * @param {Response} res - The express response object.
   * @param {NextFunction} _next - The next middleware function.
   */
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
