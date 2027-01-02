import express from "express";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import checkFileAccess from "../middleware/fileAccessMiddleware.js";

import { uploadNewVersion, getFileVersions, getVersionById, downloadVersion, restoreVersion, deleteVersion } from "../controllers/versionController.js";

const router = express.Router();

router.use(protect);

// Upload a new version
router.post(
    "/:fileId",
    upload.single("file"),
    checkFileAccess("editor"),
    uploadNewVersion
);

// Get all versions
router.get(
    "/:fileId",
    checkFileAccess("viewer"),
    getFileVersions
);

// Download a particular version
router.get(
    "/:fileId/:versionId/download",
    checkFileAccess("viewer"),
    downloadVersion
);

// Get particular version details
router.get(
    "/:fileId/:versionId",
    checkFileAccess("viewer"),
    getVersionById
);

// Restore previous version
router.post(
    "/:fileId/:versionId/restore",
    checkFileAccess("editor"),
    restoreVersion
);

// Delete previous version permanently
router.delete(
    "/:fileId/:versionId",
    checkFileAccess("owner"),
    deleteVersion
);

export default router;