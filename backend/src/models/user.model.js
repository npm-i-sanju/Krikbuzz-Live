import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30

    }, email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true

    },password:{
        type: String,
         required: [true, 'Password is required']
    },refreshToken: {
            type: String
        }
},{timestamps: true})

export const User = mongoose.model('User', userSchema);