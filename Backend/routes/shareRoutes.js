import express from "express";

import protect from "../middleware/authMiddleware.js";

import {shareFile, getSharedFiles, getFileShares, updateSharePermission, revokeFileAccess } from "../controllers/shareController.js";

const router = express.Router();

// Protect all sharing routes
router.use(protect);

// Share a file with another user
router.post("/:id/share", shareFile);

// Get files shared with the logged-in user
router.get("/shared-with-me", getSharedFiles);

// Get users with whom a file is shared
router.get("/:id/shares", getFileShares);

// Update a user's sharing permission
router.patch("/:id/share/:userId", updateSharePermission);

// Revoke a user's access
router.delete("/:id/share/:userId", revokeFileAccess);

export default router;
