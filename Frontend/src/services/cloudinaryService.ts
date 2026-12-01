interface UploadSignatureResponse {
  success: boolean;
  upload: {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
    folder: string;
    publicId: string;
    resourceType: "image" | "video";
    maxBytes: number;
    allowedFormats: string[];
  };
}

export interface UploadedPostMedia {
  type: "image" | "video";
  url: string;
  publicId: string;
  resourceType: string;
  format: string;
  width: number;
  height: number;
  size: number;
  duration: number | null;
  thumbnailUrl: string;
}

const getResourceType = (file: File): "image" | "video" => {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";

  throw new Error("Unsupported media type.");
};

const requestUploadSignature = async (
  resourceType: "image" | "video",
): Promise<UploadSignatureResponse["upload"]> => {
  const response = await fetch("/api/posts/upload-signature", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ resourceType }),
  });

  const data: UploadSignatureResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error("Unable to authorize media upload.");
  }

  return data.upload;
};

export const uploadPostMedia = async (
  file: File,
): Promise<UploadedPostMedia> => {
  const resourceType = getResourceType(file);

  // Ask the backend for a secure upload signature.
  const signatureData = await requestUploadSignature(resourceType);

  // Validate file size before uploading.
  if (file.size > signatureData.maxBytes) {
    throw new Error(
      `File size exceeds the allowed ${Math.round(
        signatureData.maxBytes / (1024 * 1024),
      )} MB limit.`,
    );
  }

  // Validate file extension.
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (
    !extension ||
    !signatureData.allowedFormats.includes(extension)
  ) {
    throw new Error("This file format is not supported.");
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("folder", signatureData.folder);
  formData.append("public_id", signatureData.publicId);
  formData.append("signature", signatureData.signature);
  formData.append("overwrite", "false");

  const cloudinaryUrl =
    `https://api.cloudinary.com/v1_1/` +
    `${signatureData.cloudName}/` +
    `${resourceType}/upload`;

  const response = await fetch(cloudinaryUrl, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Cloudinary upload failed.",
    );
  }

  return {
    type: resourceType,
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format,
    width: result.width || 0,
    height: result.height || 0,
    size: result.bytes,
    duration: result.duration || null,
    thumbnailUrl:
      resourceType === "video"
        ? result.secure_url.replace(
            /\.[^/.]+$/,
            ".jpg",
          )
        : "",
  };
};