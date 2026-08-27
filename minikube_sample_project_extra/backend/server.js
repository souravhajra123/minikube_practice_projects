const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const MONGO_HOST = process.env.MONGO_HOST || "mongodb";
const MONGO_PORT = process.env.MONGO_PORT || "27017";
const MONGO_DATABASE = process.env.MONGO_DATABASE || "demo_db";

const MONGO_USERNAME = process.env.MONGO_USERNAME;
const MONGO_PASSWORD = process.env.MONGO_PASSWORD;

const MONGO_URI =
  `mongodb://${MONGO_USERNAME}:${MONGO_PASSWORD}` +
  `@${MONGO_HOST}:${MONGO_PORT}/${MONGO_DATABASE}?authSource=admin`;

console.log("Connecting to MongoDB...");

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK"
  });
});

app.get("/ready", async (req, res) => {

  try {

    if (mongoose.connection.readyState !== 1) {

      return res.status(503).json({
        status: "NOT_READY"
      });

    }

    res.status(200).json({
      status: "READY"
    });

  } catch (error) {

    res.status(503).json({
      status: "NOT_READY"
    });

  }

});

app.post("/api/users", async (req, res) => {

  try {

    const { name, email } = req.body;

    if (!name || !email) {

      return res.status(400).json({
        message: "Name and email are required"
      });

    }

    const user = await User.create({
      name,
      email
    });

    res.status(201).json({
      message: "User saved successfully",
      user
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Something went wrong"
    });

  }

});

app.get("/api/users", async (req, res) => {

  try {

    const users = await User
      .find()
      .sort({ createdAt: -1 });

    res.json(users);

  } catch (error) {

    res.status(500).json({
      message: "Failed to fetch users"
    });

  }

});

app.listen(PORT, () => {

  console.log(
    `Backend running on port ${PORT}`
  );

});