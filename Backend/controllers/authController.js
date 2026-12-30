import User from "../models/User.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";
import nodemailer from "nodemailer";
import crypto from "crypto";

// gooogleClient to support the google login or signup
const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

// transport to send the opt to user email
const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


// user sign up
export const signup = async (req,res) => {
    try{
        const {name,email,password} = req.body;

        // Validate required fields
        if(!name || !email || !password)
        {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedemail = email.trim().toLowerCase();

        // Check whether the user already exists
        const isuserexist = await User.findOne({
            email: normalizedemail
        })

        if(isuserexist)
        {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash the password
        const hashpassword = await bcrypt.hash(password,12);

        // Create a new user
        const user = await User.create({
            name: name.trim(),
            email: normalizedemail,
            password: hashpassword,
            authProvider: "local"
        });

        // Generate JWT Token
        const token = generateToken(user._id);

        // Send the response
        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch ( error) {
        console.error("SignUp error",error.message);

        return res.status(500).json({
            success:false,
            message:"Registration failed"
        });
    }
}

// user Login
export const login = async (req,res) =>{
    try {
        const {email , password} = req.body;

        // Validate email and password
        if(!email || !password)
        {
            return res.status(400).json({
                success: false,
                message: "email and password is required"
            })
        }

        // checking is user is exist or not 
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if(!user || !user.password)
        {
            return res.status(401).json({
                success: false,
                message: "Invalid email"
            })
        }

        // checking is user active or not
        if(!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "your account is block by Admin"
            })
        }

        // password checking
        const ismatch = await bcrypt.compare(password,user.password);

        if(!ismatch)
        {
            return res.status(401).json({
                success: false,
                message: "Invalid Password"
            })
        }

        // update the login time 
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        // Send the response
        return res.status(201).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch(error) {
        console.error("Login Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
}

// Forgot password - send otp
export const forgotpasword = async (req,res) =>{
    try {
        const { email } = req.body;

        // validate the email feald
        if(!email)
        {
            return res.status(401).json({
                success: false,
                message: "Email is required"
            })
        }

        // checking is user present or not
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if(!user || !user.password)
        {
            return res.status(200).json({
                success: true,
                message: "the account not exist"
            })
        }

        // Generate a six digit otp
        const otp = crypto.randomInt(100000,1000000).toString();

        // Hash the otp and store it in the database
        const hashotp = crypto.createHash("sha256").update(otp).digest("hex");

        user.resetOtpHash = hashotp;
        user.resetOtpExpires = new Date(Date.now() + 5 * 60 * 1000);

        await user.save();

        // send the otp to user email
        await transport.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "Smart File Organizer - Password Reset OTP",
            text: `Your password reset OTP is ${otp}. It expires in 5 minutes. Do not share this OTP with anyone.`
        });

        return res.status(200).json({
            success: true,
            message: "the OTP has be sent"
        });
    } catch (error) {
        console.error("Forgot Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
}

// verfiy otp 
export const verifyOTP = async (req, res) => {
    try {
        const { email, otp} = req.body;

        // Validate all the user data
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        // finding the user and resetopt expires or not
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+resetOtpHash +resetOtpExpires");

        if (!user || !user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        // hashing the recived otp 
        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

        // compare otp hashes 
        if (otpHash !== user.resetOtpHash) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        // Set the reset password token and its expire

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetpassword = crypto.createHash("sha256").update(resetToken).digest("hex");

        user.resetPasswordExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        // null the OTP fields in user 
        user.resetOtpHash = null;
        user.resetOtpExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            resetToken
        });
        
    } catch (error) {
        console.error("otp Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
};

// Set the new password 
export const resetPassword = async (req, res) => {
    try {
        const { email, resetToken, newPassword } = req.body;

        // Validate all the user data
        if (!email || !resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select(
            "+resetpassword +resetPasswordExpires"
        );

        if (!user || !user.resetpassword || !user.resetPasswordExpires || user.resetPasswordExpires.getTime() < Date.now() )
        {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token"
            });
        }

        // verify the token
        const tokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");

        if (tokenHash !== user.resetpassword) {
            return res.status(400).json({
                success: false,
                message: "Invalid reset token"
            });
        }

        // hashing the new password and set the new password 
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        user.password = hashedPassword;

        // Clear reset token after successful password change
        user.resetpassword = null;
        user.resetPasswordExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please log in again"
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Password reset failed"
        });
    }
};

// Google login and signup 
export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        // Verify the Google ID token.
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.sub || !payload.email) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google account"
            });
        }

        if (!payload.email_verified) {
            return res.status(401).json({
                success: false,
                message: "Google email is not verified"
            });
        }

        let user = await User.findOne({
            googleId: payload.sub
        });

        if (!user) {
            const existingUser = await User.findOne({
                email: payload.email.toLowerCase()
            });

            // Do not automatically link an existing local account.
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists. Log in using your existing method."
                });
            }

            user = await User.create({
                name: payload.name || "Google User",
                email: payload.email.toLowerCase(),
                googleId: payload.sub,
                authProvider: "google",
                role: "user"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Google Login Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Google authentication failed"
        });
    }
};