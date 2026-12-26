import mongoose from 'mongoose';

const matchStateSchema = new mongoose.Schema({
    matchId: {
        type: String,
        required: true,
        unique: true
    },
    state: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
});

export const MatchState = mongoose.model('MatchState', matchStateSchema);