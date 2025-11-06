import express from "express";
import multer from "multer";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";

const app = express();
const port = process.env.PORT || 3000;

const uploadDir = "./uploads";
const outputDir = "./outputs";
for (const d of [uploadDir, outputDir]) if (!fs.existsSync(d)) fs.mkdirSync(d);

app.use(express.static("public"));
app.use("/outputs", express.static("outputs"));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.post("/upload", upload.single("video"), (req, res) => {
  const inputPath = req.file.path;
  const baseName = path.parse(req.file.originalname).name;
  const pattern = path.join(outputDir, `${baseName}_part_%03d.mp4`);

  ffmpeg(inputPath)
    .outputOptions([
      "-c", "copy",
      "-map", "0",
      "-f", "segment",
      "-segment_time", "1200",
      "-reset_timestamps", "1"
    ])
    .output(pattern)
    .on("end", () => {
      const parts = fs.readdirSync(outputDir)
        .filter(f => f.startsWith(baseName + "_part_"))
        .map(f => `/outputs/${f}`);
      fs.unlinkSync(inputPath);
      res.json({ parts });
    })
    .on("error", err => res.status(500).json({ error: err.message }))
    .run();
});

app.listen(port, () => console.log(`✅ Server running at http://localhost:${port}`));
