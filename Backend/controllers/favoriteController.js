import mongoose from "mongoose";

import Favorite from "../models/Favorite.js";
import File from "../models/File.js";

// Add File to Favorites
export const addFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        // Check whether file exists and belongs to the user
        const file = await File.findOne({
            _id: id,
            owner: userId,
            deletedAt: null
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Check whether file is already a favorite
        const existingFavorite = await Favorite.findOne({
            user: userId,
            file: id
        });

        if (existingFavorite) {
            return res.status(409).json({
                success: false,
                message: "File is already in favorites"
            });
        }

        const favorite = await Favorite.create({
            user: userId,
            file: id
        });

        return res.status(201).json({
            success: true,
            message: "File added to favorites successfully",
            favorite
        });

    } catch (error) {
        console.error("Add favorite error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add file to favorites"
        });
    }
};

// Get All Favorite Files
export const getFavorites = async (req, res) => {
    try {
        const userId = req.user._id;

        const favorites = await Favorite.find({
            user: userId
        })
            .populate({
                path: "file",
                match: {
                    deletedAt: null
                },
                select: "name mimeType extension size category folder createdAt updatedAt"
            })
            .sort({ createdAt: -1 });

        // Remove deleted or unavailable files
        const activeFavorites = favorites.filter(
            favorite => favorite.file !== null
        );

        return res.status(200).json({
            success: true,
            count: activeFavorites.length,
            favorites: activeFavorites
        });

    } catch (error) {
        console.error("Get favorites error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve favorite files"
        });
    }
};

// Remove File from Favorites
export const removeFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        const favorite = await Favorite.findOneAndDelete({
            user: userId,
            file: id
        });

        if (!favorite) {
            return res.status(404).json({
                success: false,
                message: "Favorite file not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "File removed from favorites successfully"
        });

    } catch (error) {
        console.error("Remove favorite error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove file from favorites"
        });
    }
};
