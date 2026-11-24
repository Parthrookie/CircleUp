import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 60,
    },

    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      maxlength: 30,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
      minlength: 8,
      required: function () {
        return this.authProvider === "local";
      },
    },

    passwordChangedAt: {
      type: Date,
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    avatar: {
      type: String,
      default: "",
    },

    avatarPublicId: {
      type: String,
      default: "",
    },

    coverImage: {
      type: String,
      default: "",
    },

    coverImagePublicId: {
      type: String,
      default: "",
    },

    coverPosition: {
      x: {
        type: Number,
        default: 50,
        min: 0,
        max: 100,
      },
      y: {
        type: Number,
        default: 50,
        min: 0,
        max: 100,
      },
    },

    bio: {
      type: String,
      default: "",
      maxlength: 300,
    },

    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    interests: {
      type: [String],
      enum: [
        "Technology",
        "Art & Design",
        "Gaming",
        "Music",
        "Books",
        "Photography",
        "Fitness",
        "Anime",
      ],
      default: [],
    },

    // Password Reset
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
