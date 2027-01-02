import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './config/db.js';
import authRoutes from "./routes/authRoutes.js";
import folderRoutes from "./routes/folderRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import versionRoutes from "./routes/versionRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/",(req,res)=>{
    res.send("Backend Server is Runing");
});

app.use("/api/auth",authRoutes);

app.use("/api/folders", folderRoutes);

app.use("/api/files", fileRoutes);

app.use("/api/shares", shareRoutes);

app.use("/api/versions", versionRoutes);

app.use("/api/favorites", favoriteRoutes);

const startserver = async () => {
    try
    {
        await connectDB();
        app.listen(port , () => {
            console.log(`Server runing on port ${port}`);
        });
    } catch(error) {
        console.log("server startup is failed:",error.message);
    }
};

startserver();