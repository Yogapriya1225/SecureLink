import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

export const ROLES = ['user', 'analyst', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // hidden unless asked for
    role: { type: String, enum: ROLES, default: 'user' },
    is_active: { type: Boolean, default: true },
    token_version: { type: Number, default: 0 }, // +1 on logout
  },
  { timestamps: true }
);

// Hash the password whenever it is new or changed.
userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send password or internal fields in responses.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.token_version;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
