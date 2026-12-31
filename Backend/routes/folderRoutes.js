import express from "express";

import protect from "../middleware/authMiddleware.js";

import { createFolder, getFolders, getFolderById, renameFolder, moveFolder, deleteFolder } from "../controllers/folderController.js";

const router = express.Router();

// All folder routes require authentication
router.use(protect);

// Create and retrieve folders
router.post("/", createFolder);
router.get("/", getFolders);
router.get("/:id", getFolderById);

// Rename and move folders
router.put("/:id", renameFolder);
router.patch("/:id/move", moveFolder);

// Delete folder
router.delete("/:id", deleteFolder);

export default router;