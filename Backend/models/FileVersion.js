
import mongoose from "mongoose";

const fileVersionSchema = new mongoose.Schema(
    {
        // Original file reference
        file: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "File",
            required: true
        },

        // User who uploaded this version
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Version number
        versionNumber: {
            type: Number,
            required: true,
            min: 1
        },

        // Original file name
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255
        },

        // File information
        mimeType: {
            type: String,
            required: true
        },

        extension: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        size: {
            type: Number,
            required: true,
            min: 1
        },

        // Cloudinary storage information
        cloudinaryPublicId: {
            type: String,
            required: true,
            select: false
        },

        resourceType: {
            type: String,
            enum: ["image", "video", "raw"],
            required: true
        },

        deliveryType: {
            type: String,
            default: "authenticated"
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate version numbers for the same file
fileVersionSchema.index(
    { file: 1, versionNumber: 1 },
    { unique: true }
);

// Retrieve file versions in descending order
fileVersionSchema.index(
    { file: 1, createdAt: -1 }
);

const FileVersion = mongoose.model(
    "FileVersion",
    fileVersionSchema
);

export default FileVersion;
