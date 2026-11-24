import mongoose from "mongoose";

const { Schema } = mongoose;

// =====================================
// MEDIA SCHEMA
// =====================================

const mediaSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["image", "video"],
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    thumbnailUrl: {
      type: String,
      default: "",
    },

    format: {
      type: String,
      default: "",
    },

    width: Number,
    height: Number,
    size: Number,
    duration: Number,
  },
  { _id: false }
);

// =====================================
// POLL OPTION SCHEMA
// =====================================

const pollOptionSchema = new Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    votes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  }
);

// =====================================
// POLL SCHEMA
// =====================================

const pollSchema = new Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 300,
    },

    options: {
      type: [pollOptionSchema],
      validate: {
        validator: (options) =>
          options.length >= 2 && options.length <= 6,
        message: "A poll must have between 2 and 6 options.",
      },
    },

    allowMultipleVotes: {
      type: Boolean,
      default: false,
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

// =====================================
// LINK PREVIEW SCHEMA
// =====================================

const linkPreviewSchema = new Schema(
  {
    url: {
      type: String,
      trim: true,
    },

    title: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    siteName: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// =====================================
// POST SCHEMA
// =====================================

const postSchema = new Schema(
  {
    // Basic information

    type: {
      type: String,
      enum: ["text", "image", "video", "poll"],
      default: "text",
      required: true,
    },

    title: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    content: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    tag: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "Discussion",
    },

    // Relationships

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    community: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },

    // Images and videos

    media: {
      type: [mediaSchema],
      default: [],
      validate: {
        validator: (media) => media.length <= 10,
        message: "A post cannot contain more than 10 media files.",
      },
    },

    // Polls

    poll: {
      type: pollSchema,
      default: null,
    },

    // Engagement

    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Discovery

    hashtags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],

    mentions: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Content warnings

    isSpoiler: {
      type: Boolean,
      default: false,
    },

    spoilerLabel: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    // External links

    linkPreview: {
      type: linkPreviewSchema,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================
// VALIDATION
// =====================================

postSchema.pre("validate", function () {
  const media = this.media || [];

  const imageCount = media.filter(
    (item) => item.type === "image"
  ).length;

  const videoCount = media.filter(
    (item) => item.type === "video"
  ).length;

  // Images and videos cannot be mixed.

  if (imageCount > 0 && videoCount > 0) {
    this.invalidate(
      "media",
      "A post cannot contain both images and videos."
    );
  }

  // Maximum 10 images.

  if (imageCount > 10) {
    this.invalidate(
      "media",
      "A post can contain a maximum of 10 images."
    );
  }

  // Maximum 1 video.

  if (videoCount > 1) {
    this.invalidate(
      "media",
      "A post can contain only one video."
    );
  }

  // Validate post type against media.

  if (this.type === "image" && (imageCount === 0 || videoCount > 0)) {
    this.invalidate(
      "type",
      "An image post must contain at least one image."
    );
  }

  if (this.type === "video" && (videoCount !== 1 || imageCount > 0)) {
    this.invalidate(
      "type",
      "A video post must contain exactly one video."
    );
  }

  if (this.type === "text" && media.length > 0) {
    this.invalidate(
      "type",
      "A text post cannot contain media."
    );
  }

  // Validate poll posts.

  if (this.type === "poll" && !this.poll) {
    this.invalidate(
      "poll",
      "A poll post must contain poll information."
    );
  }

  if (this.type !== "poll" && this.poll) {
    this.invalidate(
      "poll",
      "Only poll posts can contain poll information."
    );
  }

  // Require some actual post content.

  if (
    !this.title &&
    !this.content &&
    media.length === 0 &&
    !this.poll &&
    !this.linkPreview?.url
  ) {
    this.invalidate(
      "content",
      "A post must contain text, media, a poll, or a link."
    );
  }
});

// =====================================
// INDEXES
// =====================================

postSchema.index({ community: 1, createdAt: -1 });

postSchema.index({ author: 1, createdAt: -1 });

postSchema.index({ hashtags: 1 });

postSchema.index({ likes: 1 });

// =====================================
// MODEL
// =====================================

const Post = mongoose.model("Post", postSchema);

export default Post;