import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './IncidentDetail.css';

function IncidentDetail({ incidentId, onBack }) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchIncident();
  }, [incidentId]);

  const fetchIncident = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/incidents/${incidentId}`);
      setIncident(response.data);
      setFormData(response.data);
    } catch (error) {
      console.error('Error fetching incident:', error);
      setMessage('Failed to fetch incident details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setMessage('');
  };

  const handleCancel = () => {
    setEditing(false);
    setFormData(incident);
    setMessage('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value || null
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const response = await axios.patch(`/api/incidents/${incidentId}`, {
        title: formData.title,
        service: formData.service,
        severity: formData.severity,
        status: formData.status,
        owner: formData.owner,
        summary: formData.summary
      });

      setIncident(response.data);
      setFormData(response.data);
      setEditing(false);
      setMessage('Incident updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating incident:', error);
      setMessage(error.response?.data?.error || 'Failed to update incident');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="incident-detail-container">
        <button className="btn btn-secondary" onClick={onBack}>← Back to List</button>
        <div className="loading">Loading incident details...</div>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="incident-detail-container">
        <button className="btn btn-secondary" onClick={onBack}>← Back to List</button>
        <div className="loading">Incident not found</div>
      </div>
    );
  }

  const getSeverityColor = (sev) => {
    const colors = {
      'SEV1': '#c00',
      'SEV2': '#d9543f',
      'SEV3': '#856404',
      'SEV4': '#0c5460'
    };
    return colors[sev] || '#666';
  };

  return (
    <div className="incident-detail-container">
      <button className="btn btn-secondary" onClick={onBack}>← Back to List</button>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="detail-card">
        <div className="detail-header">
          {!editing && (
            <>
              <h2>{incident.title}</h2>
              {!editing && (
                <div className="header-actions">
                  <button className="btn btn-primary" onClick={handleEdit}>Edit Incident</button>
                </div>
              )}
            </>
          )}
          {editing && <h2>Edit Incident</h2>}
        </div>

        <div className="detail-content">
          {!editing ? (
            <div className="view-mode">
              <div className="detail-row">
                <div className="detail-field">
                  <label>ID</label>
                  <p className="monospace">{incident.id}</p>
                </div>
                <div className="detail-field">
                  <label>Created</label>
                  <p>{new Date(incident.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-field">
                  <label>Service</label>
                  <p>{incident.service}</p>
                </div>
                <div className="detail-field">
                  <label>Severity</label>
                  <p>
                    <span
                      className="severity-badge-detail"
                      style={{ 
                        backgroundColor: getSeverityColor(incident.severity) + '22',
                        color: getSeverityColor(incident.severity)
                      }}
                    >
                      {incident.severity}
                    </span>
                  </p>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-field">
                  <label>Status</label>
                  <p>
                    <span className={`status-badge-detail status-${incident.status.toLowerCase()}`}>
                      {incident.status}
                    </span>
                  </p>
                </div>
                <div className="detail-field">
                  <label>Owner</label>
                  <p>{incident.owner || 'Unassigned'}</p>
                </div>
              </div>

              <div className="detail-field full-width">
                <label>Summary</label>
                <p className="summary-text">{incident.summary || 'No summary provided'}</p>
              </div>

              <div className="detail-row">
                <div className="detail-field">
                  <label>Last Updated</label>
                  <p>{new Date(incident.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ) : (
            <form className="edit-mode">
              <div className="detail-row">
                <div className="form-group">
                  <label htmlFor="title">Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="detail-row">
                <div className="form-group">
                  <label htmlFor="service">Service *</label>
                  <select
                    id="service"
                    name="service"
                    value={formData.service}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="API">API</option>
                    <option value="Database">Database</option>
                    <option value="Cache">Cache</option>
                    <option value="Queue">Queue</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Auth">Auth</option>
                    <option value="Payment">Payment</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="severity">Severity *</label>
                  <select
                    id="severity"
                    name="severity"
                    value={formData.severity}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="SEV1">SEV1</option>
                    <option value="SEV2">SEV2</option>
                    <option value="SEV3">SEV3</option>
                    <option value="SEV4">SEV4</option>
                  </select>
                </div>
              </div>

              <div className="detail-row">
                <div className="form-group">
                  <label htmlFor="status">Status *</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="OPEN">Open</option>
                    <option value="MITIGATED">Mitigated</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="owner">Owner</label>
                  <input
                    type="text"
                    id="owner"
                    name="owner"
                    value={formData.owner || ''}
                    onChange={handleInputChange}
                    placeholder="Optional"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group full-width">
                <label htmlFor="summary">Summary</label>
                <textarea
                  id="summary"
                  name="summary"
                  value={formData.summary || ''}
                  onChange={handleInputChange}
                  placeholder="Optional"
                  className="form-input"
                  rows={5}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default IncidentDetail;
