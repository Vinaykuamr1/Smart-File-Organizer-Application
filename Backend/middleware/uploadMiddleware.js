import multer from "multer";
import path from "path";

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Allowed file extensions
const allowedExtensions = [
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
    ".jpg",
    ".jpeg",
    ".png",
    ".mp4"
];

// Allowed MIME types
const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/jpeg",
    "image/png",
    "video/mp4"
];

const fileFilter = (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        callback(null, true);
    } else {
        callback(new Error("File type is not allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter
});

export default upload;
