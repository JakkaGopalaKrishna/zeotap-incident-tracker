import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = join(__dirname, 'incidents.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database schema
function initializeDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS incidents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        service TEXT NOT NULL,
        severity TEXT NOT NULL CHECK(severity IN ('SEV1', 'SEV2', 'SEV3', 'SEV4')),
        status TEXT NOT NULL CHECK(status IN ('OPEN', 'MITIGATED', 'RESOLVED')) DEFAULT 'OPEN',
        owner TEXT,
        summary TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `, (err) => {
      if (err) console.error('Error creating incidents table:', err);
      else checkAndSeedDatabase();
    });

    // Create index for better query performance
    db.run(`CREATE INDEX IF NOT EXISTS idx_status ON incidents(status)`, (err) => {
      if (err) console.error('Error creating index:', err);
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_service ON incidents(service)`, (err) => {
      if (err) console.error('Error creating index:', err);
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_severity ON incidents(severity)`, (err) => {
      if (err) console.error('Error creating index:', err);
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_createdAt ON incidents(createdAt)`, (err) => {
      if (err) console.error('Error creating index:', err);
    });
  });
}

// Check if database needs seeding and seed if empty
function checkAndSeedDatabase() {
  db.get('SELECT COUNT(*) as count FROM incidents', (err, row) => {
    if (err) {
      console.error('Error checking database:', err);
      return;
    }
    if (row.count === 0) {
      seedDatabase();
    }
  });
}

// Seed database with sample data
function seedDatabase() {
  const services = ['API', 'Database', 'Cache', 'Queue', 'Frontend', 'Monitoring', 'Auth', 'Payment'];
  const severities = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
  const statuses = ['OPEN', 'MITIGATED', 'RESOLVED'];
  const owners = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', null];
  
  const incidents = [];
  const now = new Date();

  for (let i = 0; i < 200; i++) {
    const createdDaysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(now.getTime() - createdDaysAgo * 24 * 60 * 60 * 1000);
    const updatedAt = new Date(createdAt.getTime() + Math.floor(Math.random() * 10 * 24 * 60 * 60 * 1000));

    incidents.push({
      id: uuidv4(),
      title: `Incident ${i + 1}: ${generateIncidentTitle()}`,
      service: services[Math.floor(Math.random() * services.length)],
      severity: severities[Math.floor(Math.random() * severities.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      owner: owners[Math.floor(Math.random() * owners.length)],
      summary: `Description for incident ${i + 1}. ${generateSummary()}`,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString()
    });
  }

  const stmt = db.prepare(`
    INSERT INTO incidents (id, title, service, severity, status, owner, summary, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  incidents.forEach(incident => {
    stmt.run([
      incident.id, incident.title, incident.service, incident.severity,
      incident.status, incident.owner, incident.summary, incident.createdAt, incident.updatedAt
    ]);
  });

  stmt.finalize((err) => {
    if (err) {
      console.error('Error seeding database:', err);
    } else {
      console.log('Database seeded with 200 incidents');
    }
  });
}

function generateIncidentTitle() {
  const titles = [
    'High CPU usage detected',
    'Database connection timeout',
    'API response time degradation',
    'Memory leak in service',
    'Failed deployments',
    'Disk space running low',
    'Network latency spike',
    'Authentication service down',
    'Payment processing failed',
    'Cache invalidation issue'
  ];
  return titles[Math.floor(Math.random() * titles.length)];
}

function generateSummary() {
  const summaries = [
    'Service experienced intermittent errors over a 15-minute period.',
    'Multiple requests queued, causing temporary service degradation.',
    'External dependency failure caused cascading errors.',
    'Resource exhaustion detected and auto-scaling triggered.',
    'Configuration change rolled back to restore service.',
    'Third-party service provided degraded performance.',
    'Client-side caching issue resolved with cache clear.',
    'Network switch maintenance caused brief connectivity loss.'
  ];
  return summaries[Math.floor(Math.random() * summaries.length)];
}

// Routes

// GET /api/incidents - Get all incidents with pagination, filtering, and sorting
app.get('/api/incidents', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  
  const { search, severity, status, service, sort = 'createdAt', order = 'DESC' } = req.query;
  
  let whereClause = 'WHERE 1=1';
  const params = [];

  if (search) {
    whereClause += ' AND (title LIKE ? OR summary LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  if (severity) {
    whereClause += ' AND severity = ?';
    params.push(severity);
  }

  if (status) {
    whereClause += ' AND status = ?';
    params.push(status);
  }

  if (service) {
    whereClause += ' AND service = ?';
    params.push(service);
  }

  // Validate sort field to prevent SQL injection
  const validSortFields = ['createdAt', 'updatedAt', 'title', 'severity', 'status', 'service'];
  const sortField = validSortFields.includes(sort) ? sort : 'createdAt';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  // Get total count
  db.get(`SELECT COUNT(*) as count FROM incidents ${whereClause}`, params, (err, countRow) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    const total = countRow.count;
    const totalPages = Math.ceil(total / limit);

    // Get paginated results
    db.all(
      `SELECT * FROM incidents ${whereClause} ORDER BY ${sortField} ${sortOrder} LIMIT ? OFFSET ?`,
      [...params, limit, offset],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error', details: err.message });
        }

        res.json({
          data: rows,
          pagination: {
            page,
            limit,
            total,
            totalPages
          }
        });
      }
    );
  });
});

// GET /api/incidents/:id - Get single incident
app.get('/api/incidents/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM incidents WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    if (!row) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    res.json(row);
  });
});

// POST /api/incidents - Create new incident
app.post('/api/incidents', (req, res) => {
  const { title, service, severity, status = 'OPEN', owner, summary } = req.body;

  // Validation
  if (!title || !service || !severity) {
    return res.status(400).json({ error: 'Missing required fields: title, service, severity' });
  }

  if (!['SEV1', 'SEV2', 'SEV3', 'SEV4'].includes(severity)) {
    return res.status(400).json({ error: 'Invalid severity. Must be SEV1, SEV2, SEV3, or SEV4' });
  }

  if (!['OPEN', 'MITIGATED', 'RESOLVED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Must be OPEN, MITIGATED, or RESOLVED' });
  }

  const id = uuidv4();
  const now = new Date().toISOString();

  db.run(
    `INSERT INTO incidents (id, title, service, severity, status, owner, summary, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, title, service, severity, status, owner || null, summary || null, now, now],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error', details: err.message });
      }

      res.status(201).json({
        id,
        title,
        service,
        severity,
        status,
        owner: owner || null,
        summary: summary || null,
        createdAt: now,
        updatedAt: now
      });
    }
  );
});

// PATCH /api/incidents/:id - Update incident
app.patch('/api/incidents/:id', (req, res) => {
  const { id } = req.params;
  const { title, service, severity, status, owner, summary } = req.body;

  // Check if incident exists
  db.get('SELECT * FROM incidents WHERE id = ?', [id], (err, incident) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    // Validate fields if provided
    if (severity && !['SEV1', 'SEV2', 'SEV3', 'SEV4'].includes(severity)) {
      return res.status(400).json({ error: 'Invalid severity' });
    }

    if (status && !['OPEN', 'MITIGATED', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Build update query
    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (service !== undefined) {
      updates.push('service = ?');
      values.push(service);
    }
    if (severity !== undefined) {
      updates.push('severity = ?');
      values.push(severity);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    if (owner !== undefined) {
      updates.push('owner = ?');
      values.push(owner || null);
    }
    if (summary !== undefined) {
      updates.push('summary = ?');
      values.push(summary || null);
    }

    if (updates.length === 0) {
      return res.json(incident);
    }

    const now = new Date().toISOString();
    updates.push('updatedAt = ?');
    values.push(now);
    values.push(id);

    db.run(
      `UPDATE incidents SET ${updates.join(', ')} WHERE id = ?`,
      values,
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error', details: err.message });
        }

        db.get('SELECT * FROM incidents WHERE id = ?', [id], (err, updatedIncident) => {
          if (err) {
            return res.status(500).json({ error: 'Database error', details: err.message });
          }
          res.json(updatedIncident);
        });
      }
    );
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
