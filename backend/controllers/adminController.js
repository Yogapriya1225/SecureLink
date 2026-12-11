import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import URLSubmission from '../models/URLSubmission.js';
import URLScan from '../models/URLScan.js';
import ThreatAnalysis from '../models/ThreatAnalysis.js';
import ShortLink from '../models/ShortLink.js';
import SecurityReport from '../models/SecurityReport.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginate, searchRegex } from '../utils/query.js';

const findUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

export const listUsers = asyncHandler(async (req, res) => {
  const { search, role, is_active, ...page } = req.valid.query;
  const filter = {};
  if (role) filter.role = role;
  if (is_active) filter.is_active = is_active === 'true';
  if (search) filter.$or = [{ name: searchRegex(search) }, { email: searchRegex(search) }];
  res.json({ success: true, ...(await paginate(User, filter, page)) });
});

export const listAnalysts = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await paginate(User, { role: 'analyst' }, req.valid.query)) });
});

export const createAnalyst = asyncHandler(async (req, res) => {
  const { name, email, password } = req.valid.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email is already registered');
  const user = await User.create({ name, email, password, role: 'analyst' });
  await UserProfile.create({ user_id: user._id });
  res.status(201).json({ success: true, data: user });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await findUser(req.valid.params.id);
  const profile = await UserProfile.findOne({ user_id: user._id }).select('-profile_image_id');
  res.json({ success: true, data: user, profile });
});

// Change role or activate/deactivate. Admins cannot lock themselves out.
export const updateUser = asyncHandler(async (req, res) => {
  const user = await findUser(req.valid.params.id);
  if (String(user._id) === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role or status');
  user.set(req.valid.body);
  await user.save();
  res.json({ success: true, data: user });
});

export const statistics = asyncHandler(async (_req, res) => {
  const countBy = (Model, field) => Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const [users, usersByRole, submissions, scans, threats, shortLinks, clicks, reports] = await Promise.all([
    User.countDocuments(),
    countBy(User, 'role'),
    URLSubmission.countDocuments(),
    URLScan.countDocuments(),
    countBy(ThreatAnalysis, 'threat_level'),
    ShortLink.countDocuments(),
    ShortLink.aggregate([{ $group: { _id: null, total: { $sum: '$click_count' } } }]),
    SecurityReport.countDocuments(),
  ]);
  res.json({
    success: true,
    data: { users, usersByRole, submissions, scans, threats, shortLinks, totalClicks: clicks[0]?.total || 0, reports },
  });
});
