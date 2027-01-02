
import path from "path";
import crypto from "crypto";
import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import File from "../models/File.js";
import FileVersion from "../models/FileVersion.js";
import User from "../models/User.js";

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

// Delete Cloudinary asset
const removeCloudinaryFile = async (publicId, resourceType) => {
    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        type: "authenticated",
        invalidate: true
    });

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error("Cloudinary file deletion failed");
    }
};

// Validate MongoDB ID
const isValidId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Get next historical version number
const getNextVersionNumber = async (fileId) => {
    const latestVersion = await FileVersion.findOne({
        file: fileId
    }).sort({ versionNumber: -1 });

    return latestVersion
        ? latestVersion.versionNumber + 1
        : 1;
};

// Upload New File Version
export const uploadNewVersion = async (req, res) => {
    let uploadedPublicId = null;
    let resourceType = null;
    let storageUpdated = false;
    let savedVersion = null;
    let currentFileUpdated = false;

    try {
        const { fileId } = req.params;
        const uploadedFile = req.file;

        if (!isValidId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        if (!uploadedFile) {
            return res.status(400).json({
                success: false,
                message: "Please select a file"
            });
        }

        // File access middleware checks editor/owner permission
        const authorizedFile = req.targetFile;

        if (
            !authorizedFile ||
            authorizedFile._id.toString() !== fileId
        ) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Get current file with Cloudinary public ID
        const file = await File.findOne({
            _id: fileId,
            deletedAt: null
        }).select("+cloudinaryPublicId");

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // New version must have the same file type
        const newExtension = path.extname(
            uploadedFile.originalname
        ).toLowerCase();

        if (
            newExtension !== file.extension ||
            uploadedFile.mimetype !== file.mimeType
        ) {
            return res.status(400).json({
                success: false,
                message: "New version must have the same file type as the original file"
            });
        }

        // Reserve storage in the original owner's account
        const reservedUser = await User.findOneAndUpdate(
            {
                _id: file.owner,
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

        resourceType = file.resourceType;

        // Generate unique Cloudinary public ID
        const publicId = crypto.randomUUID() +
            (resourceType === "raw" ? newExtension : "");

        // Upload new version to Cloudinary
        const cloudResult = await uploadToCloudinary(
            uploadedFile.buffer,
            {
                public_id: publicId,
                resource_type: resourceType,
                type: "authenticated",
                folder: `smart-file-organizer/${file.owner}`
            }
        );

        uploadedPublicId = cloudResult.public_id;

        // Get next version number
        const nextVersionNumber = await getNextVersionNumber(file._id);

        // Save previous current version in history
        savedVersion = await FileVersion.create({
            file: file._id,
            uploadedBy: req.user._id,
            versionNumber: nextVersionNumber,
            name: file.name,
            mimeType: file.mimeType,
            extension: file.extension,
            size: file.size,
            cloudinaryPublicId: file.cloudinaryPublicId,
            resourceType: file.resourceType,
            deliveryType: file.deliveryType
        });

        // Update current file with new version
        file.size = uploadedFile.size;
        file.cloudinaryPublicId = cloudResult.public_id;
        file.resourceType = resourceType;
        file.deliveryType = "authenticated";

        await file.save();

        currentFileUpdated = true;

        return res.status(200).json({
            success: true,
            message: "New file version uploaded successfully",
            currentFile: {
                id: file._id,
                name: file.name,
                size: file.size,
                extension: file.extension,
                mimeType: file.mimeType,
                category: file.category,
                updatedAt: file.updatedAt
            },
            previousVersion: {
                id: savedVersion._id,
                versionNumber: savedVersion.versionNumber,
                size: savedVersion.size
            }
        });

    } catch (error) {
        console.error("Upload new version error:", error);

        if (!currentFileUpdated) {
            if (savedVersion) {
                try {
                    await FileVersion.findByIdAndDelete(savedVersion._id);
                } catch (rollbackError) {
                    console.error("Version rollback failed:", rollbackError);
                }
            }

            if (uploadedPublicId) {
                try {
                    await removeCloudinaryFile(
                        uploadedPublicId,
                        resourceType
                    );
                } catch (rollbackError) {
                    console.error("Cloudinary rollback failed:", rollbackError);
                }
            }

            if (storageUpdated && req.targetFile) {
                try {
                    await User.updateOne(
                        { _id: req.targetFile.owner },
                        {
                            $inc: {
                                storageUsed: -req.file.size
                            }
                        }
                    );
                } catch (rollbackError) {
                    console.error("Storage rollback failed:", rollbackError);
                }
            }
        }

        return res.status(500).json({
            success: false,
            message: "Failed to upload new file version"
        });
    }
};

// Get All Versions of a File
export const getFileVersions = async (req, res) => {
    try {
        const { fileId } = req.params;

        if (!isValidId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file ID"
            });
        }

        const versions = await FileVersion.find({
            file: fileId
        })
            .select("-cloudinaryPublicId")
            .populate("uploadedBy", "name email")
            .sort({ versionNumber: -1 });

        return res.status(200).json({
            success: true,
            count: versions.length,
            versions
        });

    } catch (error) {
        console.error("Get file versions error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve file versions"
        });
    }
};

// Get a Particular Version
export const getVersionById = async (req, res) => {
    try {
        const { fileId, versionId } = req.params;

        if (!isValidId(fileId) || !isValidId(versionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file or version ID"
            });
        }

        const version = await FileVersion.findOne({
            _id: versionId,
            file: fileId
        })
            .select("-cloudinaryPublicId")
            .populate("uploadedBy", "name email");

        if (!version) {
            return res.status(404).json({
                success: false,
                message: "File version not found"
            });
        }

        return res.status(200).json({
            success: true,
            version
        });

    } catch (error) {
        console.error("Get version details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve version details"
        });
    }
};

// Download a Previous Version
export const downloadVersion = async (req, res) => {
    try {
        const { fileId, versionId } = req.params;

        if (!isValidId(fileId) || !isValidId(versionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file or version ID"
            });
        }

        const version = await FileVersion.findOne({
            _id: versionId,
            file: fileId
        }).select("+cloudinaryPublicId");

        if (!version) {
            return res.status(404).json({
                success: false,
                message: "File version not found"
            });
        }

        // Generate temporary authenticated download URL
        const downloadUrl = cloudinary.utils.private_download_url(
            version.cloudinaryPublicId,
            version.extension.replace(".", ""),
            {
                resource_type: version.resourceType,
                type: version.deliveryType,
                expires_at: Math.floor(Date.now() / 1000) + 300,
                attachment: version.name
            }
        );

        return res.status(200).json({
            success: true,
            message: "Version download link generated successfully",
            downloadUrl
        });

    } catch (error) {
        console.error("Download version error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate version download link"
        });
    }
};

// Restore a Previous Version
export const restoreVersion = async (req, res) => {
    try {
        const { fileId, versionId } = req.params;

        if (!isValidId(fileId) || !isValidId(versionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file or version ID"
            });
        }

        // Get current file
        const file = await File.findOne({
            _id: fileId,
            deletedAt: null
        }).select("+cloudinaryPublicId");

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Get selected historical version
        const version = await FileVersion.findOne({
            _id: versionId,
            file: fileId
        }).select("+cloudinaryPublicId");

        if (!version) {
            return res.status(404).json({
                success: false,
                message: "File version not found"
            });
        }

        // Preserve current version in history before restoring
        const nextVersionNumber = await getNextVersionNumber(file._id);

        const currentVersion = await FileVersion.create({
            file: file._id,
            uploadedBy: req.user._id,
            versionNumber: nextVersionNumber,
            name: file.name,
            mimeType: file.mimeType,
            extension: file.extension,
            size: file.size,
            cloudinaryPublicId: file.cloudinaryPublicId,
            resourceType: file.resourceType,
            deliveryType: file.deliveryType
        });

        try {
            // Make selected historical version current
            file.size = version.size;
            file.cloudinaryPublicId = version.cloudinaryPublicId;
            file.resourceType = version.resourceType;
            file.deliveryType = version.deliveryType;

            await file.save();

        } catch (updateError) {
            // Remove newly created history record if update fails
            await FileVersion.findByIdAndDelete(currentVersion._id);

            throw updateError;
        }

        // Remove the selected history record because it is now current
        await FileVersion.findByIdAndDelete(version._id);

        return res.status(200).json({
            success: true,
            message: "Previous file version restored successfully",
            currentFile: {
                id: file._id,
                name: file.name,
                size: file.size,
                extension: file.extension,
                mimeType: file.mimeType,
                updatedAt: file.updatedAt
            },
            savedCurrentVersion: {
                id: currentVersion._id,
                versionNumber: currentVersion.versionNumber
            }
        });

    } catch (error) {
        console.error("Restore file version error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to restore file version"
        });
    }
};

// Permanently Delete a Previous Version
export const deleteVersion = async (req, res) => {
    try {
        const { fileId, versionId } = req.params;

        if (!isValidId(fileId) || !isValidId(versionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file or version ID"
            });
        }

        const version = await FileVersion.findOne({
            _id: versionId,
            file: fileId
        }).select("+cloudinaryPublicId");

        if (!version) {
            return res.status(404).json({
                success: false,
                message: "File version not found"
            });
        }

        // Delete asset from Cloudinary first
        await removeCloudinaryFile(
            version.cloudinaryPublicId,
            version.resourceType
        );

        // Delete version metadata from MongoDB
        await FileVersion.findByIdAndDelete(version._id);

        // Reduce original owner's storage usage
        await User.updateOne(
            { _id: req.targetFile.owner },
            {
                $inc: {
                    storageUsed: -version.size
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Previous file version deleted permanently",
            deletedVersion: {
                id: version._id,
                versionNumber: version.versionNumber,
                size: version.size
            }
        });

    } catch (error) {
        console.error("Delete file version error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete file version"
        });
    }
};
