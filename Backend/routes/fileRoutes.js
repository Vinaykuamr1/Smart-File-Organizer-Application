import express from "express";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import checkFileAccess from "../middleware/fileAccessMiddleware.js";

import { uploadFile, getFiles, getFileById, renameFile, moveFile, previewFile, downloadFile } from "../controllers/fileController.js";

import { moveToTrash, getTrashFiles, restoreFile, deletePermanently, emptyTrash, restoreAllFiles } from "../controllers/deleteController.js";

const router = express.Router();

router.use(protect);

// File Upload
router.post("/upload", upload.single("file"), uploadFile);

// Get Files
router.get("/", getFiles);

// Trash Routes (Owner only through controller checks)
router.get("/trash", getTrashFiles);
router.delete("/trash/empty", emptyTrash);
router.patch("/trash/restore-all", restoreAllFiles);

// File Preview and Download
router.get("/:id/preview", checkFileAccess("viewer"), previewFile);
router.get("/:id/download", checkFileAccess("viewer"), downloadFile);

// File Details and Management
router.get("/:id", checkFileAccess("viewer"), getFileById);
router.put("/:id/rename", checkFileAccess("editor"), renameFile);
router.patch("/:id/move", checkFileAccess("editor"), moveFile);

// Delete and Recovery
router.patch("/:id/trash", checkFileAccess("owner"), moveToTrash);
router.patch("/:id/restore", restoreFile);
router.delete("/:id/permanent", deletePermanently);

export default router;