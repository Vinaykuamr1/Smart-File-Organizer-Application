
import express from "express";

import protect from "../middleware/authMiddleware.js";

import { addFavorite, getFavorites, removeFavorite } from "../controllers/favoriteController.js";

const router = express.Router();

router.use(protect);

// Get all favorite files
router.get("/", getFavorites);

// Add file to favorites
router.patch("/:id", addFavorite);

// Remove file from favorites
router.delete("/:id", removeFavorite);

export default router;
