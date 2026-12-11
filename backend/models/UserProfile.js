import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    profile_image: { type: String, default: null },
    profile_image_id: { type: String, default: null }, // Cloudinary id, used to delete the old image
    phone: { type: String, maxlength: 20, default: '' },
    organization: { type: String, maxlength: 100, default: '' },
    designation: { type: String, maxlength: 100, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('UserProfile', schema);
