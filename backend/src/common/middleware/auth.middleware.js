const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../../models/User.model');
const Organization = require('../../models/Organization.model');
const Team = require('../../models/Team.model');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Missing bearer token');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwt.accessSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User not found or inactive');
  }

  req.user = user;
  return next();
});

const authorizeOrganization = asyncHandler(async (req, res, next) => {
  const organizationId = req.params.organizationId || req.body.organizationId;

  if (!organizationId) {
    throw new ApiError(400, 'organizationId is required');
  }

  const directAccess = await Organization.exists({
    _id: organizationId,
    $or: [
      { owner: req.user._id },
      { members: req.user._id },
    ],
  });

  const teamAccess = await Team.exists({
    organization: organizationId,
    'members.user': req.user._id,
  });

  if (!directAccess && !teamAccess) {
    throw new ApiError(403, 'You do not have access to this organization');
  }

  req.organizationId = organizationId;
  return next();
});

module.exports = {
  authenticate,
  authorizeOrganization,
};
