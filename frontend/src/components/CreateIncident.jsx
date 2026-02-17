import React, { useState } from 'react';
import axios from 'axios';
import './CreateIncident.css';

function CreateIncident({ onBack }) {
  const [formData, setFormData] = useState({
    title: '',
    service: 'API',
    severity: 'SEV3',
    status: 'OPEN',
    owner: '',
    summary: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.service) {
      newErrors.service = 'Service is required';
    }

    if (!formData.severity) {
      newErrors.severity = 'Severity is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setMessage('Please fix the errors below');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await axios.post('/api/incidents', {
        title: formData.title,
        service: formData.service,
        severity: formData.severity,
        status: formData.status,
        owner: formData.owner || null,
        summary: formData.summary || null
      });

      setMessage('Incident created successfully!');
      setTimeout(() => {
        onBack();
      }, 1500);
    } catch (error) {
      console.error('Error creating incident:', error);
      setMessage(error.response?.data?.error || 'Failed to create incident');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-incident-container">
      <button className="btn btn-secondary" onClick={onBack}>← Back to List</button>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="create-card">
        <div className="create-header">
          <h2>Create New Incident</h2>
          <p>Report a new production incident</p>
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">
                Title <span className="required">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., API response time degradation"
                className={`form-input ${errors.title ? 'error' : ''}`}
              />
              {errors.title && <span className="error-text">{errors.title}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="service">
                Service <span className="required">*</span>
              </label>
              <select
                id="service"
                name="service"
                value={formData.service}
                onChange={handleInputChange}
                className={`form-input ${errors.service ? 'error' : ''}`}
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
              {errors.service && <span className="error-text">{errors.service}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="severity">
                Severity <span className="required">*</span>
              </label>
              <select
                id="severity"
                name="severity"
                value={formData.severity}
                onChange={handleInputChange}
                className={`form-input ${errors.severity ? 'error' : ''}`}
              >
                <option value="SEV1">SEV1 - Critical</option>
                <option value="SEV2">SEV2 - High</option>
                <option value="SEV3">SEV3 - Medium</option>
                <option value="SEV4">SEV4 - Low</option>
              </select>
              {errors.severity && <span className="error-text">{errors.severity}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status</label>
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
                value={formData.owner}
                onChange={handleInputChange}
                placeholder="e.g., Alice"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="summary">Summary</label>
            <textarea
              id="summary"
              name="summary"
              value={formData.summary}
              onChange={handleInputChange}
              placeholder="Describe the incident, its impact, and actions taken..."
              className="form-input"
              rows={6}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Incident'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onBack} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateIncident;
