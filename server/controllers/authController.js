import {User} from "../models/Users.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Register a new user and retrun an auth token
export async function signup(req, res) {
    const {name, email, password} = req.body;
    if(await User.exists({email})) {
        return res.status(409).json({error: "An account with this email already exists."})
    }

    if(!password) {
        return res.status(401).json({error: "Password is required."})
    }
    
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({name, email, passwordHash});

    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "7d"});

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    res.json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
        },
        token
    })
}

// Verify user credentials and return an auth token
export async function login(req, res) {

    const {email, password} = req.body;
    const user = await User.findOne({email});

    if(!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({error: "Invalid email or password."})
    }

    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "7d"});

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    res.json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
        },
        token
    })
}

// Clear the auth token cookie and log the user out
export async function logout(_req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
}

// Return the currently logged-in user's information based on the auth token
export async function me(req, res) {
    const {_id: id, name, email, createdAt} = req.user;
    res.json({user: {id, name, email, createdAt}});
}