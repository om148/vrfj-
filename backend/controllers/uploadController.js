import cloudinary from "../config/cloudinary.js";

export const getCloudinarySignature = async (req, res) => {
  try {
    const timestamp = Math.floor(Date.now() / 1000);
    
    // only sign timestamp; preset not used for signed upload
    const signature = cloudinary.utils.api_sign_request(
      { timestamp },
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({
      timestamp,
      signature,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY
    });
  } catch (error) {
    console.error("Signature generation error:", error);
    res.status(500).json({ error: "Failed to generate signature" });
  }
};


