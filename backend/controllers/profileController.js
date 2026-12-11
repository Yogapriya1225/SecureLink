import UserProfile from '../models/UserProfile.js';
import { uploadBuffer, deleteAsset } from '../config/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const view = (profile) => {
  const data = profile.toObject();
  delete data.profile_image_id;
  return data;
};

const findOrCreate = async (userId) =>
  (await UserProfile.findOne({ user_id: userId })) || UserProfile.create({ user_id: userId });

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user, profile: view(await findOrCreate(req.user._id)) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await findOrCreate(req.user._id);
  const { name, ...fields } = req.valid.body;
  profile.set(fields);

  let oldImage = null;
  if (req.file) {
    const result = await uploadBuffer(req.file.buffer, { folder: 'securelink/profiles', resource_type: 'image' });
    oldImage = profile.profile_image_id;
    profile.profile_image = result.secure_url;
    profile.profile_image_id = result.public_id;
  }
  await profile.save();
  await deleteAsset(oldImage); // only after the new image is saved
  if (name) {
    req.user.name = name;
    await req.user.save();
  }
  res.json({ success: true, user: req.user, profile: view(profile) });
});
