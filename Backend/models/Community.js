import mongoose from "mongoose";

const { Schema } = mongoose;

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
      maxlength: 60,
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
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    // Appearance
    icon: {
      type: String,
      default: "🌐",
    },

    color: {
      type: String,
      default: "#635bdb",
    },

    banner: {
      type: String,
      default: "",
    },

    // Community Rules
    rules: {
      type: [String],
      default: [],
    },

    // Ownership
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required:true,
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
