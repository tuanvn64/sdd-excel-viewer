// Express server with 3-layer architecture integration
import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import { UploadExcelUseCase } from "./UploadExcelUseCase";
import { ErrorHandler } from "./ErrorHandler";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== Middleware ====================

// JSON parsing middleware
app.use(express.json({ limit: "20MB" }));

// serve static files from public/ (root will deliver index.html)
app.use(express.static("public"));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ==================== Routes ====================

// Root endpoint (serves UI webview). Express.static handles index.html, but keep explicit fallback.
app.get("/", (_req: Request, res: Response) => {
  res.sendFile("index.html", { root: "public" });
});

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Upload Excel file
app.post("/api/upload", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { file } = req.body;

    // Validate request structure
    if (!file || !file.name || typeof file.size !== "number" || !file.buffer) {
      return res.status(400).json({
        error: {
          code: "INVALID_REQUEST",
          message: "Request must contain file with name, size, and buffer",
          details: {},
        },
      });
    }

    // Execute use case
    const useCase = new UploadExcelUseCase();
    const result = useCase.execute({
      file: {
        name: file.name,
        size: file.size,
        buffer: Buffer.from(file.buffer),
      },
    });

    // Handle error response from use case
    if ("error" in result) {
      return res.status(400).json(result);
    }

    // Success response
    res.json({
      success: true,
      data: result.sheet.toJSON(),
    });
  } catch (error) {
    next(error);
  }
});

// ==================== Error Handler Middleware ====================

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", error);

  const errorResponse = ErrorHandler.handleError(error);
  res.status(500).json(errorResponse);
});

// ==================== 404 Handler ====================

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.path} not found`,
      details: {},
    },
  });
});

// ==================== Server Startup ====================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Excel Viewer Server Started          ║
║   Port: ${PORT}
║   Env: ${process.env.NODE_ENV || "development"}
║   Time: ${new Date().toISOString()}
╚════════════════════════════════════════╝
  `);
});

export default app;
