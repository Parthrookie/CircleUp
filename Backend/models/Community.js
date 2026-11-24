import mongoose from "mongoose";

const { Schema } = mongoose;

// =====================================
// COMMUNITY OPTIONS
// =====================================

export const COMMUNITY_CATEGORIES = [
  "Anime",
  "Gaming",
  "Technology",
  "Art",
  "Books",
  "Photography",
  "Fitness",
  "Music",
];

export const COMMUNITY_ICONS = [
  "🌐",
  "🌟", "🎌", "💻", "🎨", "🎮",
  "📚", "📸", "💪", "🎧", "🚀",
  "⚽", "🌍", "🔬", "🎬", "🐱",
  "✈️", "🍳", "🎯", "💡", "🎵",
  "🍕", "🌱", "🏆", "🧠", "✨",
];

export const COMMUNITY_BANNERS = [
  "linear-gradient(135deg, #7c3aed, #312e81)",
  "linear-gradient(135deg, #2563eb, #0f172a)",
  "linear-gradient(135deg, #f97316, #be123c)",
  "linear-gradient(135deg, #059669, #064e3b)",
  "linear-gradient(135deg, #ec4899, #831843)",
  "linear-gradient(135deg, #475569, #0f172a)",
  "linear-gradient(135deg, #2563eb, #1e3a8a)",
  "linear-gradient(135deg, #db2777, #831843)",
  "linear-gradient(135deg, #ea580c, #7c2d12)",
  "linear-gradient(135deg, #0891b2, #164e63)",
  "linear-gradient(135deg, #4f46e5, #7e22ce)",
  "linear-gradient(135deg, #be123c, #881337)",
];

// =====================================
// COMMUNITY MEMBER
// =====================================

const communityMemberSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "moderator", "member"],
      default: "member",
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

// =====================================
// COMMUNITY JOIN REQUEST
// =====================================

const joinRequestSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

// =====================================
// COMMUNITY
// =====================================

const communitySchema = new Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 40,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      enum: COMMUNITY_CATEGORIES,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 300,
    },

    // Appearance
    icon: {
      type: String,
      enum: COMMUNITY_ICONS,
      default: "🌐",
    },

    color: {
      type: String,
      default: "#635bdb",
      maxlength: 50,
    },

    banner: {
      type: String,
      enum: COMMUNITY_BANNERS,
      default: COMMUNITY_BANNERS[0],
    },

    // Community Rules
    rules: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 120,
        },
      ],
      default: [],
      validate: {
        validator: (rules) => rules.length <= 10,
        message: "A community cannot have more than 10 rules.",
      },
    },

    // Ownership
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Privacy
    privacy: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },

    // Membership
    members: {
      type: [communityMemberSchema],
      default: [],
    },

    joinRequests: {
      type: [joinRequestSchema],
      default: [],
    },

    // Pinned Posts
    pinnedPosts: [
      {
        type: Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  {
    timestamps: true,
  },
);

// =====================================
// INDEXES
// =====================================

communitySchema.index({ category: 1 });
communitySchema.index({ owner: 1 });
communitySchema.index({ privacy: 1 });
communitySchema.index({ "members.user": 1 });

// =====================================
// VIRTUAL: MEMBER COUNT
// =====================================

communitySchema.virtual("memberCount").get(function () {
  return this.members.length;
});

// =====================================
// EXPORT
// =====================================

const Community = mongoose.model("Community", communitySchema);

export default Community;