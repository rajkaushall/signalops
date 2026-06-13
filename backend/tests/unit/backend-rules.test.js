const { z } = require('zod');
const User = require('../../src/models/User.model');
const { createDeduplicationKey, matchingLevels } = require('../../src/jobs/alertEvaluation.service');
const { VALID_TRANSITIONS } = require('../../src/modules/incidents/incident.service');
const { objectId } = require('../../src/common/validators/schemas');

test('alert deduplication key is stable for a rule service window bucket', () => {
  const input = {
    ruleId: '507f1f77bcf86cd799439011',
    serviceId: '507f191e810c19729de860ea',
    timestamp: new Date('2026-06-13T10:03:00Z'),
    windowMinutes: 5,
  };

  expect(createDeduplicationKey(input)).toBe(createDeduplicationKey(input));
});

test('matching levels include the configured minimum level and higher severities', () => {
  expect(matchingLevels('error')).toEqual(['error', 'critical']);
  expect(matchingLevels('warn')).toEqual(['warn', 'error', 'critical']);
});

test('incident transition table allows realistic forward movement only', () => {
  expect(VALID_TRANSITIONS.triggered).toContain('acknowledged');
  expect(VALID_TRANSITIONS.triggered).not.toContain('closed');
  expect(VALID_TRANSITIONS.closed).toHaveLength(0);
});

test('object id validator rejects malformed ids', () => {
  const schema = z.object({ id: objectId });
  expect(schema.safeParse({ id: '507f1f77bcf86cd799439011' }).success).toBe(true);
  expect(schema.safeParse({ id: 'not-an-id' }).success).toBe(false);
});

test('user model hashes password and compares it safely', async () => {
  const user = await User.create({
    name: 'Password Test',
    email: 'password@example.com',
    password: 'StrongPass123!',
  });

  const userWithPassword = await User.findById(user._id).select('+password');
  expect(userWithPassword.password).not.toBe('StrongPass123!');
  await expect(userWithPassword.isPasswordCorrect('StrongPass123!')).resolves.toBe(true);
  await expect(userWithPassword.isPasswordCorrect('wrong-password')).resolves.toBe(false);
});
