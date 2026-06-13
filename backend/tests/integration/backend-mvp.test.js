const request = require('supertest');
const app = require('../../src/app');

const registerUser = async (email = 'kaushal@example.com') => {
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send({
      name: 'Kaushal Raj',
      email,
      password: 'StrongPass123!',
    })
    .expect(201);

  return response.body.data;
};

const createOrganization = async (accessToken, name = 'Acme Infra') => {
  const response = await request(app)
    .post('/api/v1/organizations')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ name })
    .expect(201);

  return response.body.data;
};

const createService = async (accessToken, organizationId, name = 'Payments API') => {
  const response = await request(app)
    .post(`/api/v1/organizations/${organizationId}/services`)
    .set('Authorization', `Bearer ${accessToken}`)
    .send({
      name,
      environment: 'production',
    })
    .expect(201);

  return response.body.data;
};

test('health endpoint returns standardized response', async () => {
  const response = await request(app)
    .get('/api/v1/health')
    .expect(200);

  expect(response.body.success).toBe(true);
  expect(response.body.data.status).toBe('ok');
});

test('auth flow registers, refreshes with rotation, protects me, and logs out', async () => {
  const registered = await registerUser();

  expect(registered.user.email).toBe('kaushal@example.com');
  expect(registered.accessToken).toBeTruthy();
  expect(registered.refreshToken).toBeTruthy();

  const me = await request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${registered.accessToken}`)
    .expect(200);

  expect(me.body.data.user.email).toBe('kaushal@example.com');

  const refreshed = await request(app)
    .post('/api/v1/auth/refresh')
    .send({ refreshToken: registered.refreshToken })
    .expect(200);

  expect(refreshed.body.data.refreshToken).toBeTruthy();

  await request(app)
    .post('/api/v1/auth/refresh')
    .send({ refreshToken: registered.refreshToken })
    .expect(401);

  await request(app)
    .post('/api/v1/auth/logout')
    .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`)
    .expect(200);

  await request(app)
    .post('/api/v1/auth/refresh')
    .send({ refreshToken: refreshed.body.data.refreshToken })
    .expect(401);
});

test('organization routes enforce tenant access', async () => {
  const owner = await registerUser('owner@example.com');
  const outsider = await registerUser('outsider@example.com');
  const organization = await createOrganization(owner.accessToken);

  await request(app)
    .get(`/api/v1/organizations/${organization._id}`)
    .set('Authorization', `Bearer ${owner.accessToken}`)
    .expect(200);

  await request(app)
    .get(`/api/v1/organizations/${organization._id}`)
    .set('Authorization', `Bearer ${outsider.accessToken}`)
    .expect(403);
});

test('service API key ingestion creates alert, incident, and timeline', async () => {
  const user = await registerUser();
  const organization = await createOrganization(user.accessToken);
  const service = await createService(user.accessToken, organization._id);

  await request(app)
    .post(`/api/v1/organizations/${organization._id}/alert-rules`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .send({
      service: service._id,
      name: 'Error spike',
      level: 'error',
      threshold: 1,
      windowMinutes: 5,
      severity: 'critical',
    })
    .expect(201);

  const apiKeyResponse = await request(app)
    .post(`/api/v1/organizations/${organization._id}/services/${service._id}/api-keys`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .send({ name: 'prod-ingestion' })
    .expect(201);

  const rawKey = apiKeyResponse.body.data.rawKey;

  await request(app)
    .post('/api/v1/ingestion/events')
    .set('X-SignalOps-Api-Key', rawKey)
    .send({
      level: 'error',
      message: 'database connection timeout',
      source: 'payments-api',
      metadata: { region: 'ap-south-1' },
    })
    .expect(202);

  const alerts = await request(app)
    .get(`/api/v1/organizations/${organization._id}/alerts`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .expect(200);

  expect(alerts.body.data).toHaveLength(1);
  expect(alerts.body.data[0].severity).toBe('critical');

  const incidents = await request(app)
    .get(`/api/v1/organizations/${organization._id}/incidents`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .expect(200);

  expect(incidents.body.data).toHaveLength(1);
  expect(incidents.body.data[0].status).toBe('triggered');

  const timeline = await request(app)
    .get(`/api/v1/organizations/${organization._id}/incidents/${incidents.body.data[0]._id}/timeline`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .expect(200);

  expect(timeline.body.data.length).toBeGreaterThanOrEqual(2);
});

test('incident status state machine rejects invalid transitions', async () => {
  const user = await registerUser();
  const organization = await createOrganization(user.accessToken);
  const service = await createService(user.accessToken, organization._id);

  const incident = await request(app)
    .post(`/api/v1/organizations/${organization._id}/incidents`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .send({
      service: service._id,
      title: 'Manual incident',
      severity: 'high',
    })
    .expect(201);

  await request(app)
    .patch(`/api/v1/organizations/${organization._id}/incidents/${incident.body.data._id}/status`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .send({ status: 'closed' })
    .expect(409);

  await request(app)
    .patch(`/api/v1/organizations/${organization._id}/incidents/${incident.body.data._id}/status`)
    .set('Authorization', `Bearer ${user.accessToken}`)
    .send({ status: 'acknowledged' })
    .expect(200);
});
