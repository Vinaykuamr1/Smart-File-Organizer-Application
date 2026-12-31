import mongoose from "mongoose";
import Folder from "../models/Folder.js";

// create a folder
export const createFolder = async (req, res) => {
    try {
        const { name, parentFolder = null } = req.body;

        // Validate folder name
        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Folder name is required"
            });
        }

        // Verify parent folder ID if provided
        if (
            parentFolder &&
            !mongoose.isValidObjectId(parentFolder)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid parent folder ID"
            });
        }

        // Check whether parent folder exists and belongs to user
        if (parentFolder) {
            const parent = await Folder.findOne({
                _id: parentFolder,
                owner: req.user._id
            });

            if (!parent) {
                return res.status(404).json({
                    success: false,
                    message: "Parent folder not found"
                });
            }
        }

        // Prevent duplicate folder names in the same location
        const existingFolder = await Folder.findOne({
            name: name.trim(),
            owner: req.user._id,
            parentFolder
        });

        if (existingFolder) {
            return res.status(409).json({
                success: false,
                message: "A folder with this name already exists"
            });
        }

        // Create folder
        const folder = await Folder.create({
            name: name.trim(),
            owner: req.user._id,
            parentFolder,
            fileCount: 0
        });

        return res.status(201).json({
            success: true,
            message: "Folder created successfully",
            folder
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create folder",
            error: error.message
        });
    }
};


// geting all folders 
export const getFolders = async (req, res) => {
    try {
        const { parentFolder } = req.query;

        const query = {
            owner: req.user._id
        };

        // Get root folders when parentFolder=root
        // Otherwise get children of the specified folder
        if (!parentFolder || parentFolder === "root") {
            query.parentFolder = null;
        } else {
            if (!mongoose.isValidObjectId(parentFolder)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid parent folder ID"
                });
            }

            const parent = await Folder.findOne({
                _id: parentFolder,
                owner: req.user._id
            });

            if (!parent) {
                return res.status(404).json({
                    success: false,
                    message: "Parent folder not found"
                });
            }

            query.parentFolder = parent._id;
        }

        const folders = await Folder.find(query)
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            count: folders.length,
            folders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve folders",
            error: error.message
        });
    }
};


// get the single folder
export const getFolderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid folder ID"
            });
        }

        const folder = await Folder.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: "Folder not found"
            });
        }

        return res.status(200).json({
            success: true,
            folder
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve folder",
            error: error.message
        });
    }
};


// rename the folder
export const renameFolder = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid folder ID"
            });
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "New folder name is required"
            });
        }

        const folder = await Folder.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: "Folder not found"
            });
        }

        const normalizedName = name.trim();

        // Check duplicate name in the same parent folder
        const existingFolder = await Folder.findOne({
            _id: { $ne: folder._id },
            name: normalizedName,
            owner: req.user._id,
            parentFolder: folder.parentFolder
        });

        if (existingFolder) {
            return res.status(409).json({
                success: false,
                message: "A folder with this name already exists"
            });
        }

        folder.name = normalizedName;
        await folder.save();

        return res.status(200).json({
            success: true,
            message: "Folder renamed successfully",
            folder
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to rename folder",
            error: error.message
        });
    }
};


// Move the Folder 
export const moveFolder = async (req, res) => {
    try {
        const { id } = req.params;
        const { parentFolder = null } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid folder ID"
            });
        }

        if (
            parentFolder &&
            !mongoose.isValidObjectId(parentFolder)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid destination folder ID"
            });
        }

        const folder = await Folder.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: "Folder not found"
            });
        }

        // Prevent moving a folder into itself
        if (parentFolder && folder._id.equals(parentFolder)) {
            return res.status(400).json({
                success: false,
                message: "A folder cannot be moved inside itself"
            });
        }

        if (parentFolder) {
            const destination = await Folder.findOne({
                _id: parentFolder,
                owner: req.user._id
            });

            if (!destination) {
                return res.status(404).json({
                    success: false,
                    message: "Destination folder not found"
                });
            }

            // Walk up the destination's ancestors to prevent cycles
            let currentParent = destination;

            while (currentParent) {
                if (currentParent._id.equals(folder._id)) {
                    return res.status(400).json({
                        success: false,
                        message: "Cannot move a folder inside its descendant"
                    });
                }

                if (!currentParent.parentFolder) {
                    break;
                }

                currentParent = await Folder.findOne({
                    _id: currentParent.parentFolder,
                    owner: req.user._id
                });

                if (!currentParent) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid folder hierarchy"
                    });
                }
            }
        }

        // Prevent duplicate folder names at destination
        const existingFolder = await Folder.findOne({
            _id: { $ne: folder._id },
            name: folder.name,
            owner: req.user._id,
            parentFolder
        });

        if (existingFolder) {
            return res.status(409).json({
                success: false,
                message: "A folder with this name already exists at the destination"
            });
        }

        folder.parentFolder = parentFolder;
        await folder.save();

        return res.status(200).json({
            success: true,
            message: "Folder moved successfully",
            folder
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to move folder",
            error: error.message
        });
    }
};


// Delete the Folder
export const deleteFolder = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid folder ID"
            });
        }

        const folder = await Folder.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!folder) {
            return res.status(404).json({
                success: false,
                message: "Folder not found"
            });
        }

        // Check whether the folder contains subfolders
        const hasSubfolders = await Folder.exists({
            parentFolder: folder._id,
            owner: req.user._id
        });

        if (hasSubfolders) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a folder containing subfolders"
            });
        }

        // Check whether the folder contains files
        if (folder.fileCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a folder containing files"
            });
        }

        await Folder.deleteOne({
            _id: folder._id,
            owner: req.user._id
        });

        return res.status(200).json({
            success: true,
            message: "Folder deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete folder",
            error: error.message
        });
    }
};
