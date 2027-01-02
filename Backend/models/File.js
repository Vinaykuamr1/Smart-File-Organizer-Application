import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
    {
        // File name
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255
        },

        // User owner id
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Folder containing the file
        folder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Folder",
            default: null
        },

        // File Mime type
        mimeType: {
            type: String,
            required: true
        },

        // File extension
        extension: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        // File size 
        size: {
            type: Number,
            required: true,
            min: 1
        },

        // Cloudinary asset identifier
        cloudinaryPublicId: {
            type: String,
            required: true,
            select: false
        },

        // Cloudinary resource type: image, video or raw
        resourceType: {
            type: String,
            enum: ["image", "video", "raw"],
            required: true
        },

        // Cloudinary delivery type
        deliveryType: {
            type: String,
            default: "authenticated"
        },


        // File category
        category: {
            type: String,
            enum: ["Documents", "Images", "Videos", "Others"],
            required: true
        },

        // File tags
        tags: {
            type: [String],
            default: []
        },

        // File deletion status
        deletedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster file queries
fileSchema.index({ owner: 1, folder: 1 });
fileSchema.index({ owner: 1, deletedAt: 1 });

const File = mongoose.model("File", fileSchema);

export default File;