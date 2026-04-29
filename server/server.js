const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });


async function detectFoodWithHF(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);

    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/nateraw/food",
      imageBuffer,
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_TOKEN}`,
          "Content-Type": "application/octet-stream",
        },
      }
    );

    console.log("HF RAW RESPONSE:", response.data);

    if (Array.isArray(response.data)) {
      return response.data.slice(0, 5);
    }

    return [];
  } catch (error) {
    console.error("HF ERROR FULL:");
    console.error(error.response?.data || error.message);
    return [];
  }
}


// upload endpoint
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No file received",
      });
    }

    console.log("📥 File received:", req.file.filename);

    // image analysis with sharp
    const metadata = await sharp(req.file.path).metadata();

    const foods = await detectFoodWithHF(req.file.path);

    res.json({
  success: true,
  message: "Image uploaded and analyzed",
  file: {
    filename: req.file.filename,
    size: req.file.size,
    type: req.file.mimetype,
  },
  analysis: {
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    colorChannels: metadata.channels,
    density: metadata.density,
    hasAlpha: metadata.hasAlpha,
  },
  foods,
});
  } catch (err) {
    console.error("UPLOAD ERROR:", err);

    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});