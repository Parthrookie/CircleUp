import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = (
  fileBuffer,
  folder,
  resourceType = "image"
) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `circleup/${folder}`,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
          width: result.width,
          height: result.height,
          size: result.bytes,
          duration: result.duration || null,
          thumbnailUrl: result.eager?.[0]?.secure_url || "",
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

export default uploadToCloudinary;