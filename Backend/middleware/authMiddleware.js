import jwt from "jsonwebtoken";
import User from "../models/User.js";

// checking the user is correct or not 
const auth = async (req,res,next) => {
    try {
        const authheader = req.headers.authorization;
        
        // checking is authheader is presnet or not 
        if(!authheader || !authheader.startsWith("Bearer "))
        {
            return res.status(401).json({
                success: false,
                message: "Not authorized Please log in"
            })
        }

        // taken the token from auth header
        const token = authheader.split(" ")[1];

        // verify the jwt token 
        const decode = jwt.verify(token,process.env.JWT_SECRET);

        // identify the user is present or not active
        const user = await User.findById(decode.id);

        if(!user || !user.isActive)
        {
            return res.status(401).json({
                success: false,
                message: "User is not found or Account is not active"
            })
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Authentication Error:", error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        })
    }
}

export default auth;