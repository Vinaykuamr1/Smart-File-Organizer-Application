
import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        file: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "File",
            required: true
        }
    },
    { timestamps: true }
);

// A user cannot favorite the same file twice
favoriteSchema.index(
    { user: 1, file: 1 },
    { unique: true }
);

// Quickly retrieve a user's favorite files
favoriteSchema.index({ user: 1 });

const Favorite = mongoose.model("Favorite", favoriteSchema);

export default Favorite;
