import mongoose from "mongoose";

import Share from "../models/Share.js";
import File from "../models/File.js";
import User from "../models/User.js";

// Share File
export const shareFile = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, permission } = req.body;
        const ownerId = req.user._id;

        // Validate file ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        // Validate email
        if (
            typeof email !== "string" ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Recipient email is required"
            });
        }

        // Validate permission
        if (
            permission &&
            !["viewer", "editor"].includes(permission)
        ) {
            return res.status(400).json({
                success: false,
                message: "Permission must be viewer or editor"
            });
        }

        // Check file ownership and active status
        const file = await File.findOne({
            _id: id,
            owner: ownerId,
            deletedAt: null
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found or you are not the owner"
            });
        }

        // Find recipient
        const recipient = await User.findOne({
            email: email.trim().toLowerCase(),
            isActive: true
        });

        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: "Recipient not found or inactive"
            });
        }

        // Prevent sharing with yourself
        if (recipient._id.toString() === ownerId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot share a file with yourself"
            });
        }

        // Check whether file is already shared with this user
        const existingShare = await Share.findOne({
            file: id,
            sharedWith: recipient._id
        });

        if (existingShare) {
            return res.status(409).json({
                success: false,
                message: "File is already shared with this user"
            });
        }

        // Create sharing record
        const share = await Share.create({
            file: id,
            owner: ownerId,
            sharedWith: recipient._id,
            permission: permission || "viewer"
        });

        return res.status(201).json({
            success: true,
            message: "File shared successfully",
            share
        });

    } catch (error) {
        console.error("Share File Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "File is already shared with this user"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to share file"
        });
    }
};


// Get Files Shared With Me
export const getSharedFiles = async (req, res) => {
    try {
        const userId = req.user._id;

        const shares = await Share.find({
            sharedWith: userId
        })
            .populate({
                path: "file",
                match: { deletedAt: null },
                select: "name mimeType extension size category folder owner createdAt"
            })
            .populate({
                path: "owner",
                select: "name email"
            })
            .sort({ createdAt: -1 });

        // Remove records whose files are deleted or no longer available
        const validShares = shares.filter(share => share.file);

        return res.status(200).json({
            success: true,
            count: validShares.length,
            files: validShares
        });

    } catch (error) {
        console.error("Get Shared Files Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve shared files"
        });
    }
};


// Get Users With Whom File Is Shared
export const getFileShares = async (req, res) => {
    try {
        const { id } = req.params;
        const ownerId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        // Verify file ownership
        const file = await File.findOne({
            _id: id,
            owner: ownerId,
            deletedAt: null
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Get all sharing records for this file
        const shares = await Share.find({
            file: id,
            owner: ownerId
        })
            .populate("sharedWith", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: shares.length,
            shares
        });

    } catch (error) {
        console.error("Get File Shares Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve file sharing details"
        });
    }
};


// Update Sharing Permission
export const updateSharePermission = async (req, res) => {
    try {
        const { id, userId } = req.params;
        const { permission } = req.body;
        const ownerId = req.user._id;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID or user ID"
            });
        }

        if (!["viewer", "editor"].includes(permission)) {
            return res.status(400).json({
                success: false,
                message: "Permission must be viewer or editor"
            });
        }

        // Check file ownership and active status
        const file = await File.findOne({
            _id: id,
            owner: ownerId,
            deletedAt: null
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Find and update sharing record
        const share = await Share.findOneAndUpdate(
            {
                file: id,
                owner: ownerId,
                sharedWith: userId
            },
            {
                permission
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!share) {
            return res.status(404).json({
                success: false,
                message: "Sharing record not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Sharing permission updated successfully",
            share
        });

    } catch (error) {
        console.error("Update Share Permission Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update sharing permission"
        });
    }
};


// Revoke File Access
export const revokeFileAccess = async (req, res) => {
    try {
        const { id, userId } = req.params;
        const ownerId = req.user._id;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(userId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID or user ID"
            });
        }

        // Check file ownership
        const file = await File.findOne({
            _id: id,
            owner: ownerId
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Remove sharing record
        const share = await Share.findOneAndDelete({
            file: id,
            owner: ownerId,
            sharedWith: userId
        });

        if (!share) {
            return res.status(404).json({
                success: false,
                message: "Sharing record not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "File access revoked successfully"
        });

    } catch (error) {
        console.error("Revoke File Access Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to revoke file access"
        });
    }
};
