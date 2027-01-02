
import mongoose from "mongoose";
import path from "path";
import crypto from "crypto";

import cloudinary from "../config/cloudinary.js";
import File from "../models/File.js";
import Folder from "../models/Folder.js";
import User from "../models/User.js";

// Determine file category
const getFileCategory = (mimeType) => {
    if (mimeType.startsWith("image/")) {
        return "Images";
    }

    if (mimeType.startsWith("video/")) {
        return "Videos";
    }

    if (
        mimeType === "application/pdf" ||
        mimeType === "application/msword" ||
        mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        mimeType === "text/plain"
    ) {
        return "Documents";
    }

    return "Others";
};

// Determine Cloudinary resource type
const getResourceType = (mimeType) => {
    if (mimeType.startsWith("image/")) {
        return "image";
    }

    if (mimeType.startsWith("video/")) {
        return "video";
    }

    return "raw";
};

// Upload file buffer to Cloudinary
const uploadToCloudinary = (buffer, options) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

// Delete file from Cloudinary
const removeCloudinaryFile = async (publicId, resourceType) => {
    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        type: "authenticated",
        invalidate: true
    });

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error("Cloudinary file deletion failed");
    }

    return result;
};

// Upload File
export const uploadFile = async (req, res) => {
    let savedFile = null;
    let cloudinaryPublicId = null;
    let resourceType = null;
    let storageUpdated = false;
    let folderUpdated = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file to upload"
            });
        }

        const userId = req.user._id;
        const uploadedFile = req.file;
        const folderId = req.body.folderId || null;

        // Receive and validate tags
        let tags = [];

        if (req.body.tags) {
            try {
                tags = JSON.parse(req.body.tags);
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Tags must be valid JSON"
                });
            }

            if (
                !Array.isArray(tags) ||
                !tags.every(tag => typeof tag === "string")
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Tags must be an array of strings"
                });
            }

            tags = [
                ...new Set(
                    tags
                        .map(tag => tag.trim())
                        .filter(Boolean)
                )
            ];
        }

        // Check user
        const user = await User.findById(userId);

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: "User not found or inactive"
            });
        }

        // Check folder ownership
        let folder = null;

        if (folderId) {
            if (!mongoose.isValidObjectId(folderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID"
                });
            }

            folder = await Folder.findOne({
                _id: folderId,
                owner: userId
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found"
                });
            }
        }

        // Reserve storage quota
        const reservedUser = await User.findOneAndUpdate(
            {
                _id: userId,
                isActive: true,
                $expr: {
                    $lte: [
                        {
                            $add: [
                                { $ifNull: ["$storageUsed", 0] },
                                uploadedFile.size
                            ]
                        },
                        "$storageLimit"
                    ]
                }
            },
            {
                $inc: {
                    storageUsed: uploadedFile.size
                }
            },
            { new: true }
        );

        if (!reservedUser) {
            return res.status(400).json({
                success: false,
                message: "Storage limit exceeded"
            });
        }

        storageUpdated = true;

        resourceType = getResourceType(uploadedFile.mimetype);

        const extension = path.extname(
            uploadedFile.originalname
        ).toLowerCase();

        const publicId = crypto.randomUUID() +
            (resourceType === "raw" ? extension : "");

        // Upload to Cloudinary
        const cloudResult = await uploadToCloudinary(
            uploadedFile.buffer,
            {
                public_id: publicId,
                resource_type: resourceType,
                type: "authenticated",
                folder: `smart-file-organizer/${userId}`
            }
        );

        cloudinaryPublicId = cloudResult.public_id;

        // Save file metadata
        savedFile = await File.create({
            name: uploadedFile.originalname,
            owner: userId,
            folder: folderId,
            mimeType: uploadedFile.mimetype,
            extension,
            size: uploadedFile.size,
            cloudinaryPublicId: cloudResult.public_id,
            resourceType,
            deliveryType: "authenticated",
            category: getFileCategory(uploadedFile.mimetype),
            tags
        });

        // Update folder file count
        if (folder) {
            await Folder.updateOne(
                {
                    _id: folder._id,
                    owner: userId
                },
                {
                    $inc: { fileCount: 1 }
                }
            );

            folderUpdated = true;
        }

        return res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            file: savedFile
        });

    } catch (error) {
        console.error("Upload error:", error);

        try {
            if (folderUpdated && req.body.folderId) {
                await Folder.updateOne(
                    {
                        _id: req.body.folderId,
                        owner: req.user._id
                    },
                    {
                        $inc: { fileCount: -1 }
                    }
                );
            }

            if (savedFile) {
                await File.findByIdAndDelete(savedFile._id);
            }

            if (cloudinaryPublicId) {
                await removeCloudinaryFile(
                    cloudinaryPublicId,
                    resourceType
                );
            }

            if (storageUpdated) {
                await User.updateOne(
                    { _id: req.user._id },
                    {
                        $inc: {
                            storageUsed: -req.file.size
                        }
                    }
                );
            }

        } catch (rollbackError) {
            console.error("Upload rollback failed:", rollbackError);
        }

        return res.status(500).json({
            success: false,
            message: "File upload failed"
        });
    }
};

// Get All Own Files
export const getFiles = async (req, res) => {
    try {
        const userId = req.user._id;
        const { search, folderId } = req.query;

        const query = {
            owner: userId,
            deletedAt: null
        };

        // Folder condition
        if (folderId === "root") {
            query.folder = null;
        } else if (folderId) {
            if (!mongoose.Types.ObjectId.isValid(folderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID"
                });
            }

            const folder = await Folder.findOne({
                _id: folderId,
                owner: userId
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found"
                });
            }

            query.folder = folderId;
        }

        // Smart Search: name, extension, category and tags
        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(escapedSearch, "i");

            query.$or = [
                { name: searchRegex },
                { extension: searchRegex },
                { category: searchRegex },
                { tags: searchRegex }
            ];
        }

        const files = await File.find(query)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: files.length,
            files
        });

    } catch (error) {
        console.error("Get Files Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve files"
        });
    }
};

// Get File By ID
export const getFileById = async (req, res) => {
    try {
        // File access middleware already checked permission
        const file = req.targetFile;

        return res.status(200).json({
            success: true,
            file
        });

    } catch (error) {
        console.error("Get file error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve file"
        });
    }
};

// Rename File
export const renameFile = async (req, res) => {
    try {
        const { name } = req.body;

        // Validate new file name
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 255
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid file name is required"
            });
        }

        // File access middleware already checked editor permission
        const file = req.targetFile;

        file.name = name.trim();

        await file.save();

        return res.status(200).json({
            success: true,
            message: "File renamed successfully",
            file
        });

    } catch (error) {
        console.error("Rename file error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to rename file"
        });
    }
};

// Move File
export const moveFile = async (req, res) => {
    try {
        const { folderId } = req.body;

        // File access middleware already checked editor permission
        const file = req.targetFile;

        // Important: use original file owner's ID
        // Editors must move files only into the owner's folders
        const fileOwnerId = file.owner;

        const newFolderId = folderId || null;

        // Validate destination folder
        if (newFolderId) {
            if (!mongoose.isValidObjectId(newFolderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid destination folder ID"
                });
            }

            const destinationFolder = await Folder.findOne({
                _id: newFolderId,
                owner: fileOwnerId
            });

            if (!destinationFolder) {
                return res.status(404).json({
                    success: false,
                    message: "Destination folder not found"
                });
            }
        }

        const oldFolderId = file.folder
            ? file.folder.toString()
            : null;

        if (
            oldFolderId ===
            (newFolderId ? newFolderId.toString() : null)
        ) {
            return res.status(400).json({
                success: false,
                message: "File is already in this folder"
            });
        }

        // Update file location
        file.folder = newFolderId;

        await file.save();

        // Decrease old folder count
        if (oldFolderId) {
            await Folder.updateOne(
                {
                    _id: oldFolderId,
                    owner: fileOwnerId
                },
                {
                    $inc: { fileCount: -1 }
                }
            );
        }

        // Increase new folder count
        if (newFolderId) {
            await Folder.updateOne(
                {
                    _id: newFolderId,
                    owner: fileOwnerId
                },
                {
                    $inc: { fileCount: 1 }
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: "File moved successfully",
            file
        });

    } catch (error) {
        console.error("Move file error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to move file"
        });
    }
};

// Preview File
export const previewFile = async (req, res) => {
    try {
        // Access middleware already checked permission
        const file = await File.findById(req.targetFile._id)
            .select("+cloudinaryPublicId");

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Generate signed Cloudinary delivery URL
        const previewUrl = cloudinary.url(
            file.cloudinaryPublicId,
            {
                resource_type: file.resourceType,
                type: file.deliveryType,
                sign_url: true,
                secure: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Preview URL generated successfully",
            previewUrl,
            file: {
                id: file._id,
                name: file.name,
                mimeType: file.mimeType,
                size: file.size,
                category: file.category
            }
        });

    } catch (error) {
        console.error("Preview file error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate preview URL"
        });
    }
};

// Download File
export const downloadFile = async (req, res) => {
    try {
        // Access middleware already checked permission
        const file = await File.findById(req.targetFile._id)
            .select("+cloudinaryPublicId");

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Generate authenticated download URL
        const downloadUrl = cloudinary.utils.private_download_url(
            file.cloudinaryPublicId,
            file.extension.replace(".", ""),
            {
                resource_type: file.resourceType,
                type: file.deliveryType,
                attachment: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Download URL generated successfully",
            downloadUrl
        });

    } catch (error) {
        console.error("Download file error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate download URL"
        });
    }
};
