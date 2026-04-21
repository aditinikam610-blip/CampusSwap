const functions = require("firebase-functions");
const admin = require("firebase-admin");
const cors = require("cors")({origin: true});

admin.initializeApp();

// Cloud Function to Handle Secure Image Upload
exports.uploadImage = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      if (req.method !== "POST") {
        return res.status(405).send("Method Not Allowed");
      }

      const {imageBase64, fileName, userId} = req.body;

      if (!imageBase64 || !fileName || !userId) {
        return res.status(400).send(
            "Invalid request. Missing required parameters.",
        );
      }

      const buffer = Buffer.from(imageBase64, "base64");
      const bucket = admin.storage().bucket();
      const filePath = `items/${userId}/${Date.now()}_${fileName}`;
      const file = bucket.file(filePath);

      await file.save(buffer, {
        contentType: "image/jpeg", // Adjust if needed
        public: true,
      });

      const imageUrl = file.publicUrl();
      res.status(200).json({imageUrl});
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).send("Error uploading image");
    }
  });
});
