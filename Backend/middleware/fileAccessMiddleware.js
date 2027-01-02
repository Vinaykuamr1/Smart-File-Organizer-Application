import mongoose from "mongoose";

import File from "../models/File.js";
import Share from "../models/Share.js";

// Check whether the user has permission to access a file
const checkFileAccess = (requiredPermission = "viewer") => {
    return async (req, res, next) => {
        try {
            const id = req.params.id || req.params.fileId;
            const userId = req.user._id;

            // Validate file ID
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid file ID"
                });
            }

            // Find an active file
            const file = await File.findOne({
                _id: id,
                deletedAt: null
            });

            if (!file) {
                return res.status(404).json({
                    success: false,
                    message: "File not found"
                });
            }

            // Check whether the logged-in user owns the file
            const isOwner = file.owner.toString() === userId.toString();

            if (isOwner) {
                req.targetFile = file;
                req.filePermission = "owner";
                req.isFileOwner = true;

                return next();
            }

            // Check whether the file is shared with the logged-in user
            const share = await Share.findOne({
                file: file._id,
                sharedWith: userId
            });

            if (!share) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this file"
                });
            }

            // Check permission level
            const permission = share.permission;

            const permissionLevels = {
                viewer: 1,
                editor: 2,
                owner: 3
            };

            if (
                !permissionLevels[permission] ||
                permissionLevels[permission] < permissionLevels[requiredPermission]
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission to perform this action"
                });
            }

            // Attach file information for the controller
            req.targetFile = file;
            req.filePermission = permission;
            req.isFileOwner = false;

            next();

        } catch (error) {
            console.error("File access middleware error:", error);

            return res.status(500).json({
                success: false,
                message: "Error checking file permissions"
            });
        }
    };
};

export default checkFileAccess;
