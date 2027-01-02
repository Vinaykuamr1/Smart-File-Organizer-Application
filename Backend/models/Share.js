import mongoose from "mongoose";

const shareSchema = new mongoose.Schema(
    {
        // File Id
        file: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "File",
            required: true
        },

        // owner Id
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Shared With
        sharedWith: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Permission the other users 
        permission: {
            type: String,
            enum: ["viewer", "editor"],
            default: "viewer"
        }
    },
    { timestamps: true }
);

// Prevent duplicate sharing with the same user
shareSchema.index(
    { file: 1, sharedWith: 1 },
    { unique: true }
);

// Improve shared-file searches
shareSchema.index({ sharedWith: 1 });

const Share = mongoose.model("Share", shareSchema);

export default Share;
