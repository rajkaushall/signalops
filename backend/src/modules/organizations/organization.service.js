const ApiError = require('../../common/utils/ApiError');
const slugify = require('../../common/utils/slugify');
const Organization = require('../../models/Organization.model');
const User = require('../../models/User.model');

const createOrganization = async (userId, payload) => {
  const slug = payload.slug || slugify(payload.name);

  const organization = await Organization.create({
    name: payload.name,
    slug,
    owner: userId,
    members: [userId],
  });

  return organization;
};

const listOrganizations = async (userId) => Organization.find({
  $or: [
    { owner: userId },
    { members: userId },
  ],
}).sort({ createdAt: -1 });

const getOrganization = async (organizationId) => {
  const organization = await Organization.findById(organizationId);
  if (!organization) {
    throw new ApiError(404, 'Organization not found');
  }

  return organization;
};

const updateOrganization = async (organizationId, payload) => {
  const update = { ...payload };
  const organization = await Organization.findByIdAndUpdate(
    organizationId,
    update,
    { new: true, runValidators: true }
  );

  if (!organization) {
    throw new ApiError(404, 'Organization not found');
  }

  return organization;
};

const addMember = async (organizationId, email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const organization = await Organization.findByIdAndUpdate(
    organizationId,
    { $addToSet: { members: user._id } },
    { new: true }
  );

  if (!organization) {
    throw new ApiError(404, 'Organization not found');
  }

  return organization;
};

module.exports = {
  createOrganization,
  listOrganizations,
  getOrganization,
  updateOrganization,
  addMember,
};
