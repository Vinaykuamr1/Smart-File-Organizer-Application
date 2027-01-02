import mongoose from "mongoose";

const folderSchema = new mongoose.Schema({
    // Folder name
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    // Owner of the folder
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Parent folder
    parentFolder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Folder",
        default: null
    },

    // Number of files inside the folder
    fileCount: {
        type: Number,
        default: 0,
        min: 0
    }
});

// index to access the user folders fastly
folderSchema.index({
    owner: 1,
    parentFolder: 1
});

const Folder = mongoose.model("Folder", folderSchema);

export default Folder;