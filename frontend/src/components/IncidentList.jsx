import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './IncidentList.css';

function IncidentList({ onSelectIncident, onCreateClick, refreshKey }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filters and search
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [service, setService] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('DESC');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch incidents
  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (severity) params.append('severity', severity);
      if (status) params.append('status', status);
      if (service) params.append('service', service);
      params.append('sort', sort);
      params.append('order', order);

      const response = await axios.get(`/api/incidents?${params.toString()}`);
      setIncidents(response.data.data);
      setTotal(response.data.pagination.total);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error('Error fetching incidents:', error);
      alert('Failed to fetch incidents');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, severity, status, service, sort, order]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents, refreshKey]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleSortChange = (field) => {
    if (sort === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSort(field);
      setOrder('DESC');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setSeverity('');
    setStatus('');
    setService('');
    setSort('createdAt');
    setOrder('DESC');
    setPage(1);
  };

  const getSeverityClass = (sev) => {
    return `severity-${sev.toLowerCase()}`;
  };

  const getStatusBadge = (s) => {
    const badges = {
      'OPEN': 'badge-open',
      'MITIGATED': 'badge-mitigated',
      'RESOLVED': 'badge-resolved'
    };
    return badges[s] || '';
  };

  return (
    <div className="incident-list-container">
      {/* Controls */}
      <div className="list-controls">
        <div className="control-group">
          <button className="btn btn-primary" onClick={onCreateClick}>
            + Create Incident
          </button>
        </div>

        <div className="filters">
          <input
            type="text"
            placeholder="Search incidents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />

          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">All Severities</option>
            <option value="SEV1">SEV1</option>
            <option value="SEV2">SEV2</option>
            <option value="SEV3">SEV3</option>
            <option value="SEV4">SEV4</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="MITIGATED">Mitigated</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">All Services</option>
            <option value="API">API</option>
            <option value="Database">Database</option>
            <option value="Cache">Cache</option>
            <option value="Queue">Queue</option>
            <option value="Frontend">Frontend</option>
            <option value="Monitoring">Monitoring</option>
            <option value="Auth">Auth</option>
            <option value="Payment">Payment</option>
          </select>

          {(search || severity || status || service) && (
            <button className="btn btn-secondary" onClick={handleResetFilters}>
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {loading ? (
          <div className="loading">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">
            <p>No incidents found</p>
          </div>
        ) : (
          <table className="incidents-table">
            <thead>
              <tr>
                <th onClick={() => handleSortChange('createdAt')} className="sortable">
                  Created {sort === 'createdAt' && <span>{order === 'ASC' ? '↑' : '↓'}</span>}
                </th>
                <th onClick={() => handleSortChange('title')} className="sortable">
                  Title {sort === 'title' && <span>{order === 'ASC' ? '↑' : '↓'}</span>}
                </th>
                <th onClick={() => handleSortChange('service')} className="sortable">
                  Service {sort === 'service' && <span>{order === 'ASC' ? '↑' : '↓'}</span>}
                </th>
                <th onClick={() => handleSortChange('severity')} className="sortable">
                  Severity {sort === 'severity' && <span>{order === 'ASC' ? '↑' : '↓'}</span>}
                </th>
                <th onClick={() => handleSortChange('status')} className="sortable">
                  Status {sort === 'status' && <span>{order === 'ASC' ? '↑' : '↓'}</span>}
                </th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr
                  key={incident.id}
                  onClick={() => onSelectIncident(incident.id)}
                  className="incident-row"
                >
                  <td className="date-cell">
                    {new Date(incident.createdAt).toLocaleDateString()}
                  </td>
                  <td className="title-cell">{incident.title}</td>
                  <td>{incident.service}</td>
                  <td>
                    <span className={`severity-badge ${getSeverityClass(incident.severity)}`}>
                      {incident.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadge(incident.status)}`}>
                      {incident.status}
                    </span>
                  </td>
                  <td>{incident.owner || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary"
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
          >
            Previous
          </button>

          <div className="page-info">
            Page {page} of {totalPages} ({total} total incidents)
          </div>

          <button
            className="btn btn-secondary"
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default IncidentList;
