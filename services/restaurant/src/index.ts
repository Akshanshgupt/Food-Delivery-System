import express from "express";
import client from "prom-client";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import restaurantRoutes from "./routes/restaurant.js";
import itemRoutes from './routes/menuitem.js'
import cartRoutes from './routes/cart.js'
import addressRoutes from './routes/address.js'
import orderRoutes from './routes/order.js'
import cors from "cors";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import { startPaymentConsumer } from "./config/payment.consumer.js";

dotenv.config();

// -------------------- PROMETHEUS SETUP --------------------
client.collectDefaultMetrics();

const httpRequestCounter = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"]
});

const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_ms",
  help: "HTTP request duration in ms",
  labelNames: ["method", "route", "status"],
  buckets: [50, 100, 200, 500, 1000, 2000, 5000]
});

// -------------------- INIT --------------------
const app = express();

// -------------------- MIDDLEWARE --------------------

// Request tracking middleware
app.use((req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    const route = req.route ? req.route.path : req.path;

    httpRequestCounter.inc({
      method: req.method,
      route,
      status: res.statusCode
    });

    httpRequestDuration.observe({
      method: req.method,
      route,
      status: res.statusCode
    }, duration);
  });

  next();
});

app.use(cors());
app.use(express.json());

// -------------------- ROUTES --------------------
app.use("/api/restaurant", restaurantRoutes);
app.use("/api/item", itemRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/order", orderRoutes);

// -------------------- METRICS ENDPOINT --------------------
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

// -------------------- SERVER START --------------------
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();

    await connectRabbitMQ();
    await startPaymentConsumer();

    app.listen(PORT, () => {
      console.log(`🚀 Restaurant service running on port ${PORT}`);
      console.log(`📊 Metrics available at http://localhost:${PORT}/metrics`);
    });

  } catch (error) {
    console.log("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();