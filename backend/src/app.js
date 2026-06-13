const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');

const errorMiddleware = require('./common/middleware/error.middleware');
const { authenticate, authorizeOrganization } = require('./common/middleware/auth.middleware');
const ApiError = require('./common/utils/ApiError');

const healthRoutes = require('./modules/health/health.routes');
const authRoutes = require('./modules/auth/auth.routes');
const organizationRoutes = require('./modules/organizations/organization.routes');
const teamRoutes = require('./modules/teams/team.routes');
const serviceRoutes = require('./modules/services/service.routes');
const apiKeyRoutes = require('./modules/apiKeys/apiKey.routes');
const ingestionRoutes = require('./modules/ingestion/ingestion.routes');
const alertRuleRoutes = require('./modules/alertRules/alertRule.routes');
const alertRoutes = require('./modules/alerts/alert.routes');
const incidentRoutes = require('./modules/incidents/incident.routes');

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

if (config.env === 'development') {
  app.use(morgan('dev'));
}

app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/organizations', authenticate, organizationRoutes);
app.use('/api/v1/organizations/:organizationId/teams', authenticate, authorizeOrganization, teamRoutes);
app.use('/api/v1/organizations/:organizationId/services', authenticate, authorizeOrganization, serviceRoutes);
app.use('/api/v1/organizations/:organizationId/services/:serviceId/api-keys', authenticate, authorizeOrganization, apiKeyRoutes);
app.use('/api/v1/ingestion', ingestionRoutes);
app.use('/api/v1/organizations/:organizationId/alert-rules', authenticate, authorizeOrganization, alertRuleRoutes);
app.use('/api/v1/organizations/:organizationId/alerts', authenticate, authorizeOrganization, alertRoutes);
app.use('/api/v1/organizations/:organizationId/incidents', authenticate, authorizeOrganization, incidentRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

app.use(errorMiddleware);

module.exports = app;
