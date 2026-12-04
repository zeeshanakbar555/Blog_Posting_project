const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

//env config
dotenv.config();

//router import
const userRoutes = require("./routes/userRoutes");
const blogRoutes = require("./routes/blogRoutes");

//rest object
const app = express();

//cors: FRONTEND_URL can hold one or more comma separated links
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean)
  .concat(["http://localhost:3000", "http://127.0.0.1:3000"]);

app.use(
  cors({
    origin: (origin, cb) => {
      // Vercel preview links of this account also allowed
      const isMyPreview =
        origin && /^https:\/\/[a-z0-9-]+-zeeshan-cc3d\.vercel\.app$/.test(origin);
      if (!origin || isMyPreview || allowedOrigins.includes(origin))
        return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);
app.use(express.json());
app.use(morgan("dev"));

// make sure DB is connected before every request (serverless friendly)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("DB connection failed:", error.message);
    res.status(500).send({ success: false, message: "Database connection failed" });
  }
});

//root route
app.get("/", (req, res) => {
  res.json({ success: true, message: "Blog API is running" });
});

//routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/blog", blogRoutes);

// local development only (Vercel uses api/index.js)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server Running on port no ${PORT}`);
  });
}

module.exports = app;
