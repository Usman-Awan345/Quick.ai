import OpenAI from "openai";
import sql from "../config/db.js";
import { clerkClient } from "@clerk/express";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
import axios from "axios";
import FormData from "form-data";
import fs from 'fs'
import pdf from 'pdf-parse/lib/pdf-parse.js'

const AI = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

// ========== Generate Article ==========
export const generateArticle = async (req, res) => {
  try {
    const { userId } = req.auth(); // ✅ FIXED
    const { prompt, length } = req.body;
    const { plan, free_usage } = req;

    if (plan !== "premium" && free_usage >= 10) {
      return res.json({ success: false, message: "Limit Reached. Upgrade to continue." });
    }

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: length || 300
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations(user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: { free_usage: free_usage + 1 }
      });
    }

    res.json({ success: true, content });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// ========== Generate Blog Title ==========
export const generateBlogTitle = async (req, res) => {
  try {
    const { userId } = req.auth(); // ✅ FIXED
    const { prompt } = req.body;
    const { plan, free_usage } = req;

    if (plan !== "premium" && free_usage >= 10) {
      return res.json({ success: false, message: "Limit Reached. Upgrade to continue." });
    }

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 100
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations(user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'blog-title')
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: { free_usage: free_usage + 1 }
      });
    }

    res.json({ success: true, content });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// ========== Generate Image ==========
// ✅ FIXED generateImage
export const generateImage = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt, publish } = req.body;
    const { plan } = req;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for Premium subscriptions.",
      });
    }

    const formData = new FormData();
    formData.append("prompt", prompt);

    const { data, headers } = await axios.post(
  "https://clipdrop-api.co/text-to-image/v1",
  formData,
  {
    headers: {
      "x-api-key": process.env.CLIPDROP_API_KEY,
      ...formData.getHeaders(),
    },
    responseType: "arraybuffer",
    validateStatus: () => true, // sab response accept karega
  }
);

if (headers["content-type"].includes("application/json")) {
  const errorMsg = JSON.parse(Buffer.from(data).toString("utf8"));
  throw new Error(`Clipdrop Error: ${errorMsg.error}`);
}


    // ✅ Convert binary -> base64
    const base64Image = `data:image/png;base64,${Buffer.from(
      data,
      "binary"
    ).toString("base64")}`;

    // ✅ Upload to Cloudinary
    const uploaded = await cloudinary.uploader.upload(base64Image, {
      folder: "clipdrop",
    });

    // ✅ Save in DB
    await sql`
      INSERT INTO creations(user_id, prompt, content, type, publish)
      VALUES (${userId}, ${prompt}, ${uploaded.secure_url}, 'image', ${publish ?? false})
    `;

    res.json({ success: true, content: uploaded.secure_url }); // 👈 sirf string return
  } catch (error) {
    console.error("Clipdrop Error:", error.response?.data || error.message);
    res.json({
      success: false,
      message: error.response?.data || error.message,
    });
  }
};



// ========== Background Removal ==========
export const removeImageBackground = async (req, res) => {
  try {
    const { userId } = req.auth();
    const image = req.file;
    const { plan } = req;

    if (plan !== "premium") {
      return res.json({ success: false, message: "This feature is only available for Premium subscriptions." });
    }
    if (!image) {
      return res.json({ success: false, message: "No image uploaded" });
    }

    const filePath = path.resolve(image.path);

    const { secure_url } = await cloudinary.uploader.upload(filePath, {
      transformation: [{ effect: "background_removal" }],
    });

    await sql`
      INSERT INTO creations(user_id, prompt, content, type)
      VALUES (${userId}, 'Remove Background from image', ${secure_url}, 'image')
    `;

    res.json({ success: true, content: secure_url });
  } catch (error) {
    console.error("❌ Remove BG Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};




// ========== Remove Image Object ==========
export const removeImageObject = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { object } = req.body;   // ✅ Fixed typo
    const { plan } = req;
    const image = req.file;        // ✅ multer se file aati hai

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for Premium subscriptions.",
      });
    }

    if (!image) {
      return res.json({ success: false, message: "No image uploaded" });
    }

    // ✅ Upload to Cloudinary
    const { public_id } = await cloudinary.uploader.upload(image.path);

    // ✅ Remove object using transformation
    const imageUrl = cloudinary.url(public_id, {
      transformation: [{ effect: `gen_remove:${object}` }],
      resource_type: "image",
    });

    // ✅ Save in DB
    await sql`
      INSERT INTO creations(user_id, prompt, content, type)
      VALUES (${userId}, ${`Removed ${object} from image`}, ${imageUrl}, 'image')
    `;

    res.json({ success: true, content: imageUrl });
  } catch (error) {
    console.error("❌ Remove Object Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};





// ========== Review Resume ==========
export const resumeReview = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { plan } = req;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for Premium subscriptions.",
      });
    }

    if (!req.file) {
      return res.json({ success: false, message: "No resume file uploaded." });
    }

    if (req.file.size > 5 * 1024 * 1024) {
      return res.json({
        success: false,
        message: "Resume file size exceeds allowed size (5MB).",
      });
    }

    // ✅ File is already validated as PDF by uploadResume
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);

    const prompt = `Review the following resume and provide constructive feedback on its strengths, weaknesses, and areas for improvement:\n\n${pdfData.text}`;

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 300,
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations(user_id, prompt, content, type)
      VALUES (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')
    `;

    res.json({ success: true, content });
  } catch (error) {
    console.error("❌ Resume Review Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
