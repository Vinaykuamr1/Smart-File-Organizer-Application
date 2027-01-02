import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";

import File from "../models/File.js";
import Folder from "../models/Folder.js";
import User from "../models/User.js";

// Delete a file from Cloudinary
const removeCloudinaryFile = async (publicId, resourceType) => {
    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        type: "authenticated",
        invalidate: true
    });

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error("Failed to delete file from Cloudinary");
    }

    return true;
};

// Move file to Trash
export const moveToTrash = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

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

        // Mark file as deleted
        file.deletedAt = new Date();
        await file.save();

        // Decrease active file count in the folder
        if (file.folder) {
            await Folder.updateOne(
                { _id: file.folder, owner: userId },
                { $inc: { fileCount: -1 } }
            );
        }

        return res.status(200).json({
            success: true,
            message: "File moved to Trash successfully",
            file
        });

    } catch (error) {
        console.error("Move To Trash Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to move file to Trash"
        });
    }
};


// Get all files in Trash
export const getTrashFiles = async (req, res) => {
    try {
        const userId = req.user._id;

        const files = await File.find({
            owner: userId,
            deletedAt: { $ne: null }
        })
            .populate("folder", "name")
            .sort({ deletedAt: -1 });

        return res.status(200).json({
            success: true,
            count: files.length,
            files
        });

    } catch (error) {
        console.error("Get Trash Files Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve Trash files"
        });
    }
};


// Restore file from Trash
export const restoreFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        const file = await File.findOne({
            _id: id,
            owner: userId,
            deletedAt: { $ne: null }
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found in Trash"
            });
        }

        // Check whether the original folder still exists
        if (file.folder) {
            const folder = await Folder.findOne({
                _id: file.folder,
                owner: userId
            });

            // If original folder was deleted, restore to root
            if (!folder) {
                file.folder = null;
            }
        }

        file.deletedAt = null;
        await file.save();

        // Increase active file count if restored to a folder
        if (file.folder) {
            await Folder.updateOne(
                { _id: file.folder, owner: userId },
                { $inc: { fileCount: 1 } }
            );
        }

        return res.status(200).json({
            success: true,
            message: "File restored successfully",
            file
        });

    } catch (error) {
        console.error("Restore File Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to restore file"
        });
    }
};


// Permanently delete a file
export const deletePermanently = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        const file = await File.findOne({
            _id: id,
            owner: userId,
            deletedAt: { $ne: null }
        }).select("+cloudinaryPublicId");

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found in Trash"
            });
        }

        // Delete file from Cloudinary
        await removeCloudinaryFile(
            file.cloudinaryPublicId,
            file.resourceType
        );

        // Remove file metadata from MongoDB
        await File.deleteOne({
            _id: file._id,
            owner: userId,
            deletedAt: { $ne: null }
        });

        // Reduce user's storage usage
        await User.updateOne(
            { _id: userId },
            { $inc: { storageUsed: -file.size } }
        );

        return res.status(200).json({
            success: true,
            message: "File permanently deleted successfully"
        });

    } catch (error) {
        console.error("Permanent Delete Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to permanently delete file"
        });
    }
};


// Empty Trash
export const emptyTrash = async (req, res) => {
    try {
        const userId = req.user._id;

        const files = await File.find({
            owner: userId,
            deletedAt: { $ne: null }
        }).select("+cloudinaryPublicId");

        if (files.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Trash is already empty",
                deletedCount: 0
            });
        }

        let deletedCount = 0;
        let failedCount = 0;
        let totalSize = 0;

        for (const file of files) {
            try {
                await removeCloudinaryFile(
                    file.cloudinaryPublicId,
                    file.resourceType
                );

                await File.deleteOne({
                    _id: file._id,
                    owner: userId,
                    deletedAt: { $ne: null }
                });

                totalSize += file.size;
                deletedCount++;

            } catch (error) {
                console.error(
                    `Failed to permanently delete ${file._id}:`,
                    error.message
                );

                failedCount++;
            }
        }

        // Reduce storage only for successfully deleted files
        if (totalSize > 0) {
            await User.updateOne(
                { _id: userId },
                { $inc: { storageUsed: -totalSize } }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Trash cleanup completed",
            deletedCount,
            failedCount
        });

    } catch (error) {
        console.error("Empty Trash Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to empty Trash"
        });
    }
};

// Restore eAll Files 
export const restoreAllFiles = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get all files from Trash
        const files = await File.find({
            owner: userId,
            deletedAt: { $ne: null }
        });

        if (files.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Trash is already empty",
                restoredCount: 0
            });
        }

        let restoredCount = 0;

        for (const file of files) {
            try {
                // Check whether the original folder still exists
                if (file.folder) {
                    const folder = await Folder.findOne({
                        _id: file.folder,
                        owner: userId
                    });

                    // Restore to root if the folder no longer exists
                    if (!folder) {
                        file.folder = null;
                    }
                }

                // Restore the file
                file.deletedAt = null;
                await file.save();

                // Update folder file count
                if (file.folder) {
                    await Folder.updateOne(
                        {
                            _id: file.folder,
                            owner: userId
                        },
                        {
                            $inc: { fileCount: 1 }
                        }
                    );
                }

                restoredCount++;

            } catch (error) {
                console.error(
                    `Failed to restore file ${file._id}:`,
                    error.message
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Restore all operation completed",
            restoredCount,
            failedCount: files.length - restoredCount
        });

    } catch (error) {
        console.error("Restore All Files Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to restore all files"
        });
    }
};
