import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock3,
  Database,
  KeyRound,
  Layers3,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Send,
  Server,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const AUTH_STORAGE_KEY = 'signalops.session';
const ORG_STORAGE_KEY = 'signalops.organization';

const EMPTY_AUTH_FORM = {
  name: '',
  email: '',
  password: '',
};

const INCIDENT_STATUSES = ['triggered', 'acknowledged', 'investigating', 'resolved', 'closed'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const LEVELS = ['debug', 'info', 'warn', 'error', 'critical'];

function getInitialSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  if (!session) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

function getId(value) {
  if (!value) {
    return '';
  }

  return typeof value === 'string' ? value : value._id || value.id || '';
}

function formatDate(value) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function serviceName(services, idOrService) {
  const id = getId(idOrService);
  return services.find((service) => service._id === id)?.name || 'Unknown service';
}

function compactId(value) {
  const id = getId(value);
  return id ? `${id.slice(0, 6)}...${id.slice(-4)}` : 'n/a';
}

function App() {
  const [session, setSession] = useState(getInitialSession);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState(EMPTY_AUTH_FORM);
  const [user, setUser] = useState(session?.user || null);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrgId, setSelectedOrgId] = useState(
    localStorage.getItem(ORG_STORAGE_KEY) || ''
  );
  const [teams, setTeams] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [apiKeys, setApiKeys] = useState([]);
  const [alertRules, setAlertRules] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState('');
  const [timeline, setTimeline] = useState([]);
  const [latestRawKey, setLatestRawKey] = useState('');
  const [health, setHealth] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const [orgForm, setOrgForm] = useState({ name: '', slug: '' });
  const [teamForm, setTeamForm] = useState({ name: '', description: '' });
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    environment: 'production',
  });
  const [keyForm, setKeyForm] = useState({ name: 'Production ingestion key' });
  const [logForm, setLogForm] = useState({
    apiKey: '',
    level: 'error',
    message: 'checkout-api timeout while calling payment gateway',
    source: 'frontend-console',
  });
  const [ruleForm, setRuleForm] = useState({
    name: 'High error rate',
    level: 'error',
    threshold: 1,
    windowMinutes: 5,
    severity: 'high',
    service: '',
  });
  const [incidentForm, setIncidentForm] = useState({
    title: 'Manual incident',
    description: '',
    severity: 'medium',
    service: '',
  });
  const [statusForm, setStatusForm] = useState({
    status: 'acknowledged',
    message: '',
  });
  const [comment, setComment] = useState('');

  const selectedOrg = useMemo(
    () => organizations.find((organization) => organization._id === selectedOrgId),
    [organizations, selectedOrgId]
  );
  const selectedIncident = useMemo(
    () => incidents.find((incident) => incident._id === selectedIncidentId),
    [incidents, selectedIncidentId]
  );

  const activeIncidents = useMemo(
    () => incidents.filter((incident) => !['resolved', 'closed'].includes(incident.status)),
    [incidents]
  );
  const openAlerts = useMemo(
    () => alerts.filter((alert) => alert.status === 'open'),
    [alerts]
  );

  const setMessage = useCallback((type, text) => {
    setNotice({ type, text });
  }, []);

  const request = useCallback(async (path, options = {}) => {
    const headers = { ...(options.headers || {}) };
    let body = options.body;

    if (body && typeof body !== 'string' && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }

    if (options.auth !== false && session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      body,
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(payload.message || `Request failed with ${response.status}`);
    }

    return payload.data;
  }, [session?.accessToken]);

  const loadHealth = useCallback(async () => {
    try {
      const data = await request('/health', { auth: false });
      setHealth(data);
    } catch (error) {
      setHealth({ status: 'offline', error: error.message });
    }
  }, [request]);

  const loadAccount = useCallback(async () => {
    if (!session?.accessToken) {
      return;
    }

    const data = await request('/auth/me');
    setUser(data.user);
    setOrganizations(data.organizations || []);

    const savedOrgIsAvailable = data.organizations?.some(
      (organization) => organization._id === selectedOrgId
    );
    const nextOrgId = savedOrgIsAvailable ? selectedOrgId : data.organizations?.[0]?._id || '';

    if (nextOrgId !== selectedOrgId) {
      setSelectedOrgId(nextOrgId);
    }
  }, [request, selectedOrgId, session?.accessToken]);

  const loadKeys = useCallback(async (orgId, serviceId) => {
    if (!orgId || !serviceId) {
      setApiKeys([]);
      return;
    }

    const data = await request(`/organizations/${orgId}/services/${serviceId}/api-keys`);
    setApiKeys(data || []);
  }, [request]);

  const loadOrgData = useCallback(async () => {
    if (!selectedOrgId || !session?.accessToken) {
      setTeams([]);
      setServices([]);
      setAlertRules([]);
      setAlerts([]);
      setIncidents([]);
      setTimeline([]);
      return;
    }

    const [teamData, serviceData, ruleData, alertData, incidentData] = await Promise.all([
      request(`/organizations/${selectedOrgId}/teams`),
      request(`/organizations/${selectedOrgId}/services`),
      request(`/organizations/${selectedOrgId}/alert-rules`),
      request(`/organizations/${selectedOrgId}/alerts`),
      request(`/organizations/${selectedOrgId}/incidents`),
    ]);

    setTeams(teamData || []);
    setServices(serviceData || []);
    setAlertRules(ruleData || []);
    setAlerts(alertData || []);
    setIncidents(incidentData || []);

    const nextServiceId = selectedServiceId || serviceData?.[0]?._id || '';
    setSelectedServiceId(nextServiceId);
    setRuleForm((current) => ({ ...current, service: current.service || nextServiceId }));
    setIncidentForm((current) => ({ ...current, service: current.service || nextServiceId }));

    const nextIncidentId = incidentData?.some((incident) => incident._id === selectedIncidentId)
      ? selectedIncidentId
      : incidentData?.[0]?._id || '';
    setSelectedIncidentId(nextIncidentId);

    if (nextServiceId) {
      await loadKeys(selectedOrgId, nextServiceId);
    }
  }, [
    loadKeys,
    request,
    selectedIncidentId,
    selectedOrgId,
    selectedServiceId,
    session?.accessToken,
  ]);

  const loadTimeline = useCallback(async () => {
    if (!selectedOrgId || !selectedIncidentId) {
      setTimeline([]);
      return;
    }

    const data = await request(`/organizations/${selectedOrgId}/incidents/${selectedIncidentId}/timeline`);
    setTimeline(data || []);
  }, [request, selectedIncidentId, selectedOrgId]);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  useEffect(() => {
    if (session?.accessToken) {
      loadAccount().catch((error) => setMessage('error', error.message));
    }
  }, [loadAccount, session?.accessToken, setMessage]);

  useEffect(() => {
    if (selectedOrgId) {
      localStorage.setItem(ORG_STORAGE_KEY, selectedOrgId);
      loadOrgData().catch((error) => setMessage('error', error.message));
    }
  }, [loadOrgData, selectedOrgId, setMessage]);

  useEffect(() => {
    if (selectedOrgId && selectedServiceId) {
      loadKeys(selectedOrgId, selectedServiceId).catch((error) => setMessage('error', error.message));
    }
  }, [loadKeys, selectedOrgId, selectedServiceId, setMessage]);

  useEffect(() => {
    if (selectedOrgId && selectedIncidentId) {
      loadTimeline().catch((error) => setMessage('error', error.message));
    }
  }, [loadTimeline, selectedIncidentId, selectedOrgId, setMessage]);

  const runAction = async (successMessage, action) => {
    setBusy(true);
    setNotice(null);

    try {
      await action();
      setMessage('success', successMessage);
    } catch (error) {
      setMessage('error', error.message);
    } finally {
      setBusy(false);
    }
  };

  const submitAuth = (event) => {
    event.preventDefault();
    runAction(authMode === 'login' ? 'Signed in' : 'Account created', async () => {
      const body = authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const data = await request(`/auth/${authMode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        body,
        auth: false,
      });
      setSession(data);
      saveSession(data);
      setUser(data.user);
    });
  };

  const logout = () => {
    saveSession(null);
    setSession(null);
    setUser(null);
    setOrganizations([]);
    setSelectedOrgId('');
    setMessage('success', 'Signed out');
  };

  const refreshSession = () => {
    if (!session?.refreshToken) {
      setMessage('error', 'No refresh token is available');
      return;
    }

    runAction('Session refreshed', async () => {
      const data = await request('/auth/refresh', {
        method: 'POST',
        body: { refreshToken: session.refreshToken },
        auth: false,
      });
      setSession(data);
      saveSession(data);
      setUser(data.user);
      await loadAccount();
    });
  };

  const createOrganization = (event) => {
    event.preventDefault();
    runAction('Organization created', async () => {
      const payload = {
        name: orgForm.name,
        ...(orgForm.slug ? { slug: orgForm.slug } : {}),
      };
      const organization = await request('/organizations', { method: 'POST', body: payload });
      setOrgForm({ name: '', slug: '' });
      setSelectedOrgId(organization._id);
      await loadAccount();
    });
  };

  const createTeam = (event) => {
    event.preventDefault();
    runAction('Team created', async () => {
      await request(`/organizations/${selectedOrgId}/teams`, {
        method: 'POST',
        body: {
          name: teamForm.name,
          ...(teamForm.description ? { description: teamForm.description } : {}),
        },
      });
      setTeamForm({ name: '', description: '' });
      await loadOrgData();
    });
  };

  const createService = (event) => {
    event.preventDefault();
    runAction('Service registered', async () => {
      const service = await request(`/organizations/${selectedOrgId}/services`, {
        method: 'POST',
        body: {
          name: serviceForm.name,
          description: serviceForm.description,
          environment: serviceForm.environment,
        },
      });
      setServiceForm({ name: '', description: '', environment: 'production' });
      setSelectedServiceId(service._id);
      await loadOrgData();
    });
  };

  const createApiKey = (event) => {
    event.preventDefault();
    runAction('API key generated', async () => {
      const data = await request(
        `/organizations/${selectedOrgId}/services/${selectedServiceId}/api-keys`,
        { method: 'POST', body: { name: keyForm.name } }
      );
      setLatestRawKey(data.rawKey);
      setLogForm((current) => ({ ...current, apiKey: data.rawKey }));
      await loadKeys(selectedOrgId, selectedServiceId);
    });
  };

  const ingestLog = (event) => {
    event.preventDefault();
    runAction('Log event accepted', async () => {
      await request('/ingestion/events', {
        method: 'POST',
        auth: false,
        headers: { 'X-SignalOps-Api-Key': logForm.apiKey },
        body: {
          level: logForm.level,
          message: logForm.message,
          source: logForm.source,
          metadata: { submittedFrom: 'signalops-console' },
        },
      });
      await loadOrgData();
    });
  };

  const createAlertRule = (event) => {
    event.preventDefault();
    runAction('Alert rule created', async () => {
      await request(`/organizations/${selectedOrgId}/alert-rules`, {
        method: 'POST',
        body: {
          name: ruleForm.name,
          level: ruleForm.level,
          threshold: Number(ruleForm.threshold),
          windowMinutes: Number(ruleForm.windowMinutes),
          severity: ruleForm.severity,
          ...(ruleForm.service ? { service: ruleForm.service } : {}),
        },
      });
      await loadOrgData();
    });
  };

  const acknowledgeAlert = (alertId) => {
    runAction('Alert acknowledged', async () => {
      await request(`/organizations/${selectedOrgId}/alerts/${alertId}/acknowledge`, {
        method: 'POST',
      });
      await loadOrgData();
    });
  };

  const createIncident = (event) => {
    event.preventDefault();
    runAction('Incident created', async () => {
      const incident = await request(`/organizations/${selectedOrgId}/incidents`, {
        method: 'POST',
        body: {
          title: incidentForm.title,
          description: incidentForm.description,
          severity: incidentForm.severity,
          service: incidentForm.service,
        },
      });
      setSelectedIncidentId(incident._id);
      await loadOrgData();
    });
  };

  const updateIncidentStatus = (event) => {
    event.preventDefault();
    runAction('Incident status updated', async () => {
      await request(`/organizations/${selectedOrgId}/incidents/${selectedIncidentId}/status`, {
        method: 'PATCH',
        body: {
          status: statusForm.status,
          ...(statusForm.message ? { message: statusForm.message } : {}),
        },
      });
      setStatusForm({ status: 'acknowledged', message: '' });
      await loadOrgData();
      await loadTimeline();
    });
  };

  const addTimelineComment = (event) => {
    event.preventDefault();
    runAction('Timeline comment added', async () => {
      await request(`/organizations/${selectedOrgId}/incidents/${selectedIncidentId}/timeline`, {
        method: 'POST',
        body: { message: comment },
      });
      setComment('');
      await loadTimeline();
    });
  };

  if (!session?.accessToken) {
    return (
      <main className="auth-screen">
        <section className="auth-copy">
          <div className="brand-mark">
            <Activity size={28} />
            <span>SignalOps</span>
          </div>
          <h1>Incident command for service teams</h1>
          <p>
            Register a workspace, create services, generate ingestion keys, and drive alerts
            into incidents from one operational console.
          </p>
          <div className="health-line">
            <span className={`health-dot ${health?.status === 'ok' ? 'ok' : 'bad'}`} />
            API {health?.status === 'ok' ? 'online' : 'not reachable'} at {API_BASE_URL}
          </div>
        </section>

        <section className="auth-panel">
          <div className="segmented">
            <button
              className={authMode === 'login' ? 'active' : ''}
              type="button"
              onClick={() => setAuthMode('login')}
            >
              Sign in
            </button>
            <button
              className={authMode === 'register' ? 'active' : ''}
              type="button"
              onClick={() => setAuthMode('register')}
            >
              Register
            </button>
          </div>

          {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

          <form className="form-stack" onSubmit={submitAuth}>
            {authMode === 'register' && (
              <label>
                Name
                <input
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Avery SRE"
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={busy}>
              {busy ? <Loader2 className="spin" size={18} /> : <ShieldCheck size={18} />}
              {authMode === 'login' ? 'Enter Console' : 'Create Workspace'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <Activity size={26} />
          <span>SignalOps</span>
        </div>
        <button className="ghost-button" type="button" onClick={loadOrgData}>
          <RefreshCw size={16} />
          Refresh
        </button>

        <section className="sidebar-section">
          <h2>Organizations</h2>
          <div className="org-list">
            {organizations.map((organization) => (
              <button
                key={organization._id}
                className={organization._id === selectedOrgId ? 'org-button active' : 'org-button'}
                type="button"
                onClick={() => setSelectedOrgId(organization._id)}
              >
                <Layers3 size={16} />
                <span>{organization.name}</span>
              </button>
            ))}
          </div>
        </section>

        <form className="compact-form" onSubmit={createOrganization}>
          <input
            value={orgForm.name}
            onChange={(event) => setOrgForm({ ...orgForm, name: event.target.value })}
            placeholder="New organization"
            required
          />
          <input
            value={orgForm.slug}
            onChange={(event) => setOrgForm({ ...orgForm, slug: event.target.value })}
            placeholder="optional-slug"
          />
          <button className="icon-button wide" type="submit" disabled={busy}>
            <Plus size={16} />
            Create
          </button>
        </form>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{selectedOrg?.name || 'No organization selected'}</p>
            <h1>Incident Console</h1>
          </div>
          <div className="topbar-actions">
            <span className={`health-pill ${health?.status === 'ok' ? 'ok' : 'bad'}`}>
              <span className="health-dot" />
              API {health?.status === 'ok' ? 'online' : 'offline'}
            </span>
            <button className="ghost-button" type="button" onClick={refreshSession}>
              <RefreshCw size={16} />
              Token
            </button>
            <button className="ghost-button" type="button" onClick={logout}>
              <LogOut size={16} />
              {user?.name || 'Sign out'}
            </button>
          </div>
        </header>

        {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

        {!selectedOrgId ? (
          <section className="empty-state">
            <Database size={34} />
            <h2>Create an organization to begin</h2>
            <p>The sidebar form creates the tenant that owns services, rules, alerts, and incidents.</p>
          </section>
        ) : (
          <>
            <section className="metric-grid">
              <Metric icon={Server} label="Services" value={services.length} />
              <Metric icon={Bell} label="Open alerts" value={openAlerts.length} intent="warning" />
              <Metric icon={AlertTriangle} label="Active incidents" value={activeIncidents.length} intent="danger" />
              <Metric icon={CheckCircle2} label="Rules" value={alertRules.length} intent="success" />
            </section>

            <section className="panel-grid">
              <Panel title="Service Registry" icon={Server}>
                <form className="form-grid" onSubmit={createService}>
                  <label>
                    Service
                    <input
                      value={serviceForm.name}
                      onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })}
                      placeholder="checkout-api"
                      required
                    />
                  </label>
                  <label>
                    Environment
                    <select
                      value={serviceForm.environment}
                      onChange={(event) => setServiceForm({ ...serviceForm, environment: event.target.value })}
                    >
                      <option value="development">Development</option>
                      <option value="staging">Staging</option>
                      <option value="production">Production</option>
                    </select>
                  </label>
                  <label className="wide-field">
                    Description
                    <input
                      value={serviceForm.description}
                      onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })}
                      placeholder="Primary checkout path"
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={busy}>
                    <Plus size={17} />
                    Add Service
                  </button>
                </form>

                <div className="row-list">
                  {services.map((service) => (
                    <button
                      key={service._id}
                      className={service._id === selectedServiceId ? 'data-row active' : 'data-row'}
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(service._id);
                        setRuleForm((current) => ({ ...current, service: service._id }));
                        setIncidentForm((current) => ({ ...current, service: service._id }));
                      }}
                    >
                      <span>
                        <strong>{service.name}</strong>
                        <small>{service.environment} - {service.status || 'operational'}</small>
                      </span>
                      <small>{compactId(service._id)}</small>
                    </button>
                  ))}
                </div>
              </Panel>

              <Panel title="Teams" icon={UserPlus}>
                <form className="form-stack" onSubmit={createTeam}>
                  <label>
                    Name
                    <input
                      value={teamForm.name}
                      onChange={(event) => setTeamForm({ ...teamForm, name: event.target.value })}
                      placeholder="Platform on-call"
                      required
                    />
                  </label>
                  <label>
                    Description
                    <input
                      value={teamForm.description}
                      onChange={(event) => setTeamForm({ ...teamForm, description: event.target.value })}
                      placeholder="Owns production response"
                    />
                  </label>
                  <button className="secondary-button" type="submit" disabled={busy}>
                    <Plus size={17} />
                    Add Team
                  </button>
                </form>
                <div className="chip-list">
                  {teams.map((team) => (
                    <span className="chip" key={team._id}>{team.name}</span>
                  ))}
                  {teams.length === 0 && <p className="muted">No teams yet.</p>}
                </div>
              </Panel>

              <Panel title="Ingestion Keys" icon={KeyRound}>
                <form className="form-stack" onSubmit={createApiKey}>
                  <label>
                    Service
                    <select
                      value={selectedServiceId}
                      onChange={(event) => setSelectedServiceId(event.target.value)}
                      required
                    >
                      <option value="">Select service</option>
                      {services.map((service) => (
                        <option key={service._id} value={service._id}>{service.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Key name
                    <input
                      value={keyForm.name}
                      onChange={(event) => setKeyForm({ name: event.target.value })}
                      required
                    />
                  </label>
                  <button className="secondary-button" type="submit" disabled={busy || !selectedServiceId}>
                    <KeyRound size={17} />
                    Generate
                  </button>
                </form>

                {latestRawKey && (
                  <div className="secret-box">
                    <span>Raw key shown once</span>
                    <code>{latestRawKey}</code>
                  </div>
                )}

                <div className="row-list dense">
                  {apiKeys.map((apiKey) => (
                    <div className="data-row" key={apiKey._id}>
                      <span>
                        <strong>{apiKey.name}</strong>
                        <small>{apiKey.keyPrefix}...</small>
                      </span>
                      <small>{apiKey.revokedAt ? 'revoked' : 'active'}</small>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Log Ingestion" icon={Send}>
                <form className="form-stack" onSubmit={ingestLog}>
                  <label>
                    API key
                    <input
                      value={logForm.apiKey}
                      onChange={(event) => setLogForm({ ...logForm, apiKey: event.target.value })}
                      placeholder="sigops_live_..."
                      required
                    />
                  </label>
                  <label>
                    Level
                    <select
                      value={logForm.level}
                      onChange={(event) => setLogForm({ ...logForm, level: event.target.value })}
                    >
                      {LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                    </select>
                  </label>
                  <label>
                    Source
                    <input
                      value={logForm.source}
                      onChange={(event) => setLogForm({ ...logForm, source: event.target.value })}
                    />
                  </label>
                  <label>
                    Message
                    <textarea
                      value={logForm.message}
                      onChange={(event) => setLogForm({ ...logForm, message: event.target.value })}
                      rows={3}
                      required
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={busy}>
                    <Send size={17} />
                    Send Event
                  </button>
                </form>
                <p className="callout">
                  Run MongoDB, Redis, API, and the alert worker for end-to-end automatic incidents.
                </p>
              </Panel>

              <Panel title="Alert Rules" icon={Bell}>
                <form className="form-grid" onSubmit={createAlertRule}>
                  <label className="wide-field">
                    Name
                    <input
                      value={ruleForm.name}
                      onChange={(event) => setRuleForm({ ...ruleForm, name: event.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Service
                    <select
                      value={ruleForm.service}
                      onChange={(event) => setRuleForm({ ...ruleForm, service: event.target.value })}
                    >
                      <option value="">All services</option>
                      {services.map((service) => (
                        <option key={service._id} value={service._id}>{service.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Level
                    <select
                      value={ruleForm.level}
                      onChange={(event) => setRuleForm({ ...ruleForm, level: event.target.value })}
                    >
                      {LEVELS.filter((level) => !['debug', 'info'].includes(level)).map((level) => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Threshold
                    <input
                      type="number"
                      min="1"
                      value={ruleForm.threshold}
                      onChange={(event) => setRuleForm({ ...ruleForm, threshold: event.target.value })}
                    />
                  </label>
                  <label>
                    Window
                    <input
                      type="number"
                      min="1"
                      value={ruleForm.windowMinutes}
                      onChange={(event) => setRuleForm({ ...ruleForm, windowMinutes: event.target.value })}
                    />
                  </label>
                  <label>
                    Severity
                    <select
                      value={ruleForm.severity}
                      onChange={(event) => setRuleForm({ ...ruleForm, severity: event.target.value })}
                    >
                      {SEVERITIES.map((severity) => (
                        <option key={severity} value={severity}>{severity}</option>
                      ))}
                    </select>
                  </label>
                  <button className="primary-button" type="submit" disabled={busy || services.length === 0}>
                    <Plus size={17} />
                    Create Rule
                  </button>
                </form>

                <div className="row-list">
                  {alertRules.map((rule) => (
                    <div className="data-row" key={rule._id}>
                      <span>
                        <strong>{rule.name}</strong>
                        <small>
                          {rule.threshold} {rule.level}+ in {rule.windowMinutes}m - {rule.severity}
                        </small>
                      </span>
                      <StatusBadge value={rule.isEnabled ? 'enabled' : 'disabled'} />
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Alerts" icon={AlertTriangle}>
                <div className="row-list">
                  {alerts.map((alert) => (
                    <div className="data-row action-row" key={alert._id}>
                      <span>
                        <strong>{alert.title}</strong>
                        <small>
                          {serviceName(services, alert.service)} - {alert.eventCount} events - {formatDate(alert.lastSeenAt)}
                        </small>
                      </span>
                      <StatusBadge value={alert.status} />
                      {alert.status === 'open' && (
                        <button
                          className="icon-only"
                          type="button"
                          title="Acknowledge alert"
                          onClick={() => acknowledgeAlert(alert._id)}
                        >
                          <CheckCircle2 size={17} />
                        </button>
                      )}
                    </div>
                  ))}
                  {alerts.length === 0 && <p className="muted">No alerts yet.</p>}
                </div>
              </Panel>

              <Panel title="Incidents" icon={Clock3} span>
                <form className="form-grid" onSubmit={createIncident}>
                  <label className="wide-field">
                    Title
                    <input
                      value={incidentForm.title}
                      onChange={(event) => setIncidentForm({ ...incidentForm, title: event.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Service
                    <select
                      value={incidentForm.service}
                      onChange={(event) => setIncidentForm({ ...incidentForm, service: event.target.value })}
                      required
                    >
                      <option value="">Select service</option>
                      {services.map((service) => (
                        <option key={service._id} value={service._id}>{service.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Severity
                    <select
                      value={incidentForm.severity}
                      onChange={(event) => setIncidentForm({ ...incidentForm, severity: event.target.value })}
                    >
                      {SEVERITIES.map((severity) => (
                        <option key={severity} value={severity}>{severity}</option>
                      ))}
                    </select>
                  </label>
                  <label className="wide-field">
                    Description
                    <input
                      value={incidentForm.description}
                      onChange={(event) => setIncidentForm({ ...incidentForm, description: event.target.value })}
                      placeholder="What is affected?"
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={busy || services.length === 0}>
                    <Plus size={17} />
                    Open Incident
                  </button>
                </form>

                <div className="incident-layout">
                  <div className="row-list">
                    {incidents.map((incident) => (
                      <button
                        key={incident._id}
                        className={incident._id === selectedIncidentId ? 'data-row active' : 'data-row'}
                        type="button"
                        onClick={() => setSelectedIncidentId(incident._id)}
                      >
                        <span>
                          <strong>{incident.title}</strong>
                          <small>
                            {serviceName(services, incident.service)} - {formatDate(incident.createdAt)}
                          </small>
                        </span>
                        <StatusBadge value={incident.status} />
                      </button>
                    ))}
                    {incidents.length === 0 && <p className="muted">No incidents yet.</p>}
                  </div>

                  <div className="timeline-panel">
                    {selectedIncident ? (
                      <>
                        <div className="timeline-heading">
                          <span>
                            <strong>{selectedIncident.title}</strong>
                            <small>{selectedIncident.severity} severity</small>
                          </span>
                          <StatusBadge value={selectedIncident.status} />
                        </div>
                        <form className="inline-form" onSubmit={updateIncidentStatus}>
                          <select
                            value={statusForm.status}
                            onChange={(event) => setStatusForm({ ...statusForm, status: event.target.value })}
                          >
                            {INCIDENT_STATUSES.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                          <input
                            value={statusForm.message}
                            onChange={(event) => setStatusForm({ ...statusForm, message: event.target.value })}
                            placeholder="Status note"
                          />
                          <button className="icon-button" type="submit" disabled={busy}>
                            <CheckCircle2 size={16} />
                            Update
                          </button>
                        </form>
                        <div className="timeline">
                          {timeline.map((event) => (
                            <div className="timeline-item" key={event._id}>
                              <span className="timeline-dot" />
                              <div>
                                <strong>{event.eventType.replaceAll('_', ' ')}</strong>
                                <p>{event.message}</p>
                                <small>{formatDate(event.createdAt)}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                        <form className="inline-form" onSubmit={addTimelineComment}>
                          <input
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Add timeline comment"
                            required
                          />
                          <button className="icon-button" type="submit" disabled={busy}>
                            <Send size={16} />
                            Add
                          </button>
                        </form>
                      </>
                    ) : (
                      <div className="empty-state compact">
                        <Clock3 size={28} />
                        <p>Select an incident to inspect its timeline.</p>
                      </div>
                    )}
                  </div>
                </div>
              </Panel>
            </section>
          </>
        )}
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value, intent = 'neutral' }) {
  return (
    <div className={`metric-card ${intent}`}>
      <Icon size={22} />
      <span>
        <strong>{value}</strong>
        <small>{label}</small>
      </span>
    </div>
  );
}

function Panel({ title, icon: Icon, children, span = false }) {
  return (
    <section className={span ? 'panel span-panel' : 'panel'}>
      <header className="panel-header">
        <span>
          <Icon size={18} />
          {title}
        </span>
      </header>
      {children}
    </section>
  );
}

function StatusBadge({ value }) {
  return <span className={`status-badge ${value}`}>{value}</span>;
}

export default App;
