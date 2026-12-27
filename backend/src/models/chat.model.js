import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
  matchId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  text: { type: String, required: true, maxlength: 200 },
  at: { type: Number, required: true },
});

chatSchema.index({ at: -1 });

export const Chat = mongoose.model('Chat', chatSchema);