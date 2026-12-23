import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, 
        required: true, 
        trim: true, 
        maxlength: 100
    },
    email: {type: String, 
        required: true, 
        trim: true, 
        unique: true, 
        lowercase: true, 
        maxlength: 200
    },
    passwordHash: {type: String, 
        required: true
    },
},{timestamps: true});

export const User = mongoose.model("User", userSchema);