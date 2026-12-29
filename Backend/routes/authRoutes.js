import express from "express";
import { signup,login,forgotpasword,verifyOTP,resetPassword,googleLogin } from "../controllers/authController.js";

const router = express.Router();

// User registration 
router.post("/signup",signup);

// User Login
router.post("/login",login);

// User Forgot password
router.post("/forgetpassword",forgotpasword);

// verify the otp
router.post("/verifyotp",verifyOTP);

// reset the password
router.post("/resetPassword",resetPassword);

// Google login and signup
router.post("/googleLogin",googleLogin);

export default router;