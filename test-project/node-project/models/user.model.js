const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    passwordUpdatedAt: {
        type: Date,
        default: Date.now
    },
    isTemporaryPassword: {
        type: Boolean,
        default: false
    },
    loginAttempts: {
        type: Number,
        default: 0
    },
    lockStatus: {
        type: Boolean,
        default: false
    },
    lockUntil: {
        type: Date
    },
    refreshToken: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Add password hashing middleware
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.incrementLoginAttempts = async function() {
    this.loginAttempts += 1;
    if (this.loginAttempts >= 5) {
        this.lockStatus = true;
        this.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 minutes
    }
    await this.save();
};

userSchema.methods.resetLoginAttempts = async function() {
    this.loginAttempts = 0;
    this.lockStatus = false;
    this.lockUntil = undefined;
    await this.save();
};

userSchema.methods.getPasswordExpiryDays = function() {
    if (!this.isTemporaryPassword) return null;
    const daysLeft = 7 - Math.floor((Date.now() - this.passwordUpdatedAt) / (1000 * 60 * 60 * 24));
    return Math.max(0, daysLeft);
};

const User = mongoose.model('User', userSchema);

module.exports = User;