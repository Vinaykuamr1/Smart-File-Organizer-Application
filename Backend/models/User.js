
import mongoose from "mongoose";

// User schema
const userschema = new mongoose.Schema(
    {
        // User information
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            default: null,
            select: false
        },

        // Authentication details
        googleId: {
            type: String,
            unique: true,
            sparse: true
        },

        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local"
        },

        // User role and permissions
        role: {
            type: String,
            enum: ["admin", "user"],
            default: "user"
        },

        // Storage details in MB
        storageLimit: {
            type: Number,
            default: 1024
        },

        storageUsed: {
            type: Number,
            default: 0
        },

        // Login details
        lastLogin: {
            type: Date,
            default: null
        },

        // otp details
        resetOtpHash: {
            type: String,
            default: null,
            select: false
        },

        resetOtpExpires: {
            type: Date,
            default: null,
            select: false
        },

        // password reset details
        resetpassword: {
            type: String,
            default: null,
            select: false
        },

        resetPasswordExpires:{
            type: Date,
            default: null,
            select: false
        },

        // Account status
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Create User model
const User = mongoose.model("User", userschema);

export default User;
