import mongoose from 'mongoose';

const authoritySchema = new mongoose.Schema({
    walletAddress: { type: String, required: true, unique: true, lowercase: true },
    jurisdiction: { type: String, required: true },
    level: { type: Number, required: true },
    registeredAt: { type: Date, default: Date.now }
});

export default mongoose.model('Authority', authoritySchema);
