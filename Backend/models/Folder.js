import mongoose from "mongoose";

const folderschema = new mongoose.Schema({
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

    // Parent Folder
    parentfolder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Folder",
        required: true
    },

    // No of files
    filecount: {
        type: number,
        default: 0,
        min: 0
    }
})

// index to access the user folders fastly 
folderschema.index({
    owner: 1,
    parentfolder: 1
})

const Folder = mongoose.model("Folder",folderschema);

export default Folder;