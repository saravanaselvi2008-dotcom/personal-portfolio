const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { Pool } = require('pg');
const config = require('../config/env');

const SEED_PROFILE = {
  full_name: 'Saravana Selvi',
  headline: 'Full-Stack Developer & Software Engineer',
  bio: 'Passionate developer building clean, database-backed web applications and object-oriented Java systems. Experienced with HTML, CSS, JavaScript, Node.js, Express.js, Java, and relational databases (PostgreSQL, MySQL, SQLite).',
  location: 'India',
  email: 'saravanaselvi2008@example.com',
  github_url: 'https://github.com/saravanaselvi2008-dotcom',
  linkedin_url: '',
  resume_url: ''
};

const SEED_SKILLS = [
  { name: 'HTML5', category: 'Frontend', level: 92 },
  { name: 'CSS3', category: 'Frontend', level: 88 },
  { name: 'JavaScript (ES6+)', category: 'Frontend', level: 86 },
  { name: 'Node.js', category: 'Backend', level: 84 },
  { name: 'Express.js', category: 'Backend', level: 85 },
  { name: 'Java (OOP / JDBC)', category: 'Backend', level: 90 },
  { name: 'PostgreSQL', category: 'Database', level: 82 },
  { name: 'SQLite / MySQL', category: 'Database', level: 85 },
  { name: 'Git & GitHub', category: 'Tools', level: 88 }
];

const SEED_PROJECTS = [
  {
    title: 'Personal Portfolio Website',
    summary: 'Full-stack personal portfolio with dynamic project, skill, profile, and contact management.',
    description:
      'Built with an HTML/CSS/JavaScript frontend, a RESTful Node.js + Express.js backend, and dual PostgreSQL/SQLite persistence. Includes category filtering, dark/light themes, live CRUD dashboard, and deployment configs for Heroku and Vercel.',
    category: 'Full-Stack',
    tech_stack: 'HTML5, CSS3, JavaScript, Node.js, Express.js, PostgreSQL, SQLite',
    github_url: 'https://github.com/saravanaselvi2008-dotcom/personal-portfolio',
    live_url: '',
    featured: 1
  },
  {
    title: 'BookNest — Library Management System',
    summary: 'Layered Java & JDBC library application supporting book inventory, member limits, and automated fine calculation.',
    description:
      'A 3-tier console application built in Java using the DAO design pattern. Supports physical copy tracking, a 3-book borrowing limit per member, automated Rs. 2/day late fine calculation after 7 days, overloaded search, and relational database persistence (SQLite/MySQL/PostgreSQL).',
    category: 'Backend',
    tech_stack: 'Java, OOP, JDBC, DAO Pattern, SQLite, MySQL, Maven',
    github_url: 'https://github.com/saravanaselvi2008-dotcom/java-project',
    live_url: '',
    featured: 1
  },
  {
    title: 'CineBook — Movie Ticket Booking Counter',
    summary: 'Object-oriented cinema ticket counter with live 5x8 seat maps, pricing tiers, coupons, and booking cancellation.',
    description:
      'Console-based movie ticket booking system featuring enum-driven pricing tiers (Regular, Premium, VIP), Bookable interface abstraction, 2D seat grids, coupon discounts, auto-generated booking IDs, all-or-nothing seat validation, and 80% refund cancellation logic.',
    category: 'Backend',
    tech_stack: 'Java, OOP, Enums, Interfaces, Automated Unit Tests',
    github_url: 'https://github.com/saravanaselvi2008-dotcom',
    live_url: '',
    featured: 1
  }
];

function createSqliteAdapter(sqlitePath) {
  if (sqlitePath !== ':memory:') {
    fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  }
  const db = new DatabaseSync(sqlitePath);

  async function init() {
    db.exec(`
      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY,
        full_name TEXT NOT NULL,
        headline TEXT NOT NULL,
        bio TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        github_url TEXT NOT NULL DEFAULT '',
        linkedin_url TEXT NOT NULL DEFAULT '',
        resume_url TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 80,
        icon TEXT NOT NULL DEFAULT 'code',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Full-Stack',
        tech_stack TEXT NOT NULL,
        github_url TEXT NOT NULL DEFAULT '',
        live_url TEXT NOT NULL DEFAULT '',
        featured INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_name TEXT NOT NULL,
        sender_email TEXT NOT NULL,
        subject TEXT NOT NULL,
        body TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    await seedIfEmpty();
  }

  async function seedIfEmpty() {
    const now = new Date().toISOString();
    const profileRow = db.prepare('SELECT id FROM profile WHERE id = 1').get();
    if (!profileRow) {
      db.prepare(`
        INSERT INTO profile (id, full_name, headline, bio, location, email, github_url, linkedin_url, resume_url, updated_at)
        VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        SEED_PROFILE.full_name,
        SEED_PROFILE.headline,
        SEED_PROFILE.bio,
        SEED_PROFILE.location,
        SEED_PROFILE.email,
        SEED_PROFILE.github_url,
        SEED_PROFILE.linkedin_url,
        SEED_PROFILE.resume_url,
        now
      );
    }

    const skillCount = db.prepare('SELECT COUNT(*) AS count FROM skills').get().count;
    if (skillCount === 0) {
      const stmt = db.prepare('INSERT INTO skills (name, category, level, created_at) VALUES (?, ?, ?, ?)');
      for (const s of SEED_SKILLS) {
        stmt.run(s.name, s.category, s.level, now);
      }
    }

    const projCount = db.prepare('SELECT COUNT(*) AS count FROM projects').get().count;
    if (projCount === 0) {
      const stmt = db.prepare(`
        INSERT INTO projects (title, summary, description, category, tech_stack, github_url, live_url, featured, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const p of SEED_PROJECTS) {
        stmt.run(p.title, p.summary, p.description, p.category, p.tech_stack, p.github_url, p.live_url, p.featured, now);
      }
    }
  }

  return {
    engine: 'SQLite',
    init,
    close: async () => db.close(),
    getProfile: async () => db.prepare('SELECT * FROM profile WHERE id = 1').get(),
    updateProfile: async (data) => {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE profile
        SET full_name = ?, headline = ?, bio = ?, location = ?, email = ?, github_url = ?, linkedin_url = ?, resume_url = ?, updated_at = ?
        WHERE id = 1
      `).run(
        data.full_name,
        data.headline,
        data.bio,
        data.location,
        data.email,
        data.github_url,
        data.linkedin_url,
        data.resume_url,
        now
      );
      return db.prepare('SELECT * FROM profile WHERE id = 1').get();
    },
    listSkills: async () => db.prepare('SELECT * FROM skills ORDER BY level DESC, id ASC').all(),
    createSkill: async ({ name, category, level }) => {
      const now = new Date().toISOString();
      const result = db.prepare('INSERT INTO skills (name, category, level, created_at) VALUES (?, ?, ?, ?)').run(
        name,
        category,
        level,
        now
      );
      return db.prepare('SELECT * FROM skills WHERE id = ?').get(result.lastInsertRowid);
    },
    deleteSkill: async (id) => {
      const result = db.prepare('DELETE FROM skills WHERE id = ?').run(id);
      return result.changes > 0;
    },
    listProjects: async () => db.prepare('SELECT * FROM projects ORDER BY id DESC').all(),
    createProject: async (data) => {
      const now = new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO projects (title, summary, description, category, tech_stack, github_url, live_url, featured, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        data.title,
        data.summary,
        data.description,
        data.category,
        data.tech_stack,
        data.github_url,
        data.live_url,
        data.featured ?? 1,
        now
      );
      return db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
    },
    updateProject: async (id, data) => {
      const result = db.prepare(`
        UPDATE projects
        SET title = ?, summary = ?, description = ?, category = ?, tech_stack = ?, github_url = ?, live_url = ?
        WHERE id = ?
      `).run(
        data.title,
        data.summary,
        data.description,
        data.category,
        data.tech_stack,
        data.github_url,
        data.live_url,
        id
      );
      if (result.changes === 0) return null;
      return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    },
    deleteProject: async (id) => {
      const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
      return result.changes > 0;
    },
    listMessages: async () => db.prepare('SELECT * FROM messages ORDER BY id DESC').all(),
    createMessage: async (data) => {
      const now = new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO messages (sender_name, sender_email, subject, body, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(data.sender_name, data.sender_email, data.subject, data.body, now);
      return db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
    }
  };
}

function createPostgresAdapter(connectionString) {
  const useSsl = !/localhost|127\.0\.0\.1/i.test(connectionString);
  const pool = new Pool({
    connectionString,
    ssl: useSsl ? { rejectUnauthorized: false } : false
  });

  async function init() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY,
        full_name TEXT NOT NULL,
        headline TEXT NOT NULL,
        bio TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        github_url TEXT NOT NULL DEFAULT '',
        linkedin_url TEXT NOT NULL DEFAULT '',
        resume_url TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS skills (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 80,
        icon TEXT NOT NULL DEFAULT 'code',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Full-Stack',
        tech_stack TEXT NOT NULL,
        github_url TEXT NOT NULL DEFAULT '',
        live_url TEXT NOT NULL DEFAULT '',
        featured INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_name TEXT NOT NULL,
        sender_email TEXT NOT NULL,
        subject TEXT NOT NULL,
        body TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    const now = new Date().toISOString();
    const profileRes = await pool.query('SELECT id FROM profile WHERE id = 1');
    if (profileRes.rowCount === 0) {
      await pool.query(
        `INSERT INTO profile (id, full_name, headline, bio, location, email, github_url, linkedin_url, resume_url, updated_at)
         VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          SEED_PROFILE.full_name,
          SEED_PROFILE.headline,
          SEED_PROFILE.bio,
          SEED_PROFILE.location,
          SEED_PROFILE.email,
          SEED_PROFILE.github_url,
          SEED_PROFILE.linkedin_url,
          SEED_PROFILE.resume_url,
          now
        ]
      );
    }

    const skillCount = Number((await pool.query('SELECT COUNT(*) AS count FROM skills')).rows[0].count);
    if (skillCount === 0) {
      for (const s of SEED_SKILLS) {
        await pool.query(
          'INSERT INTO skills (name, category, level, created_at) VALUES ($1, $2, $3, $4)',
          [s.name, s.category, s.level, now]
        );
      }
    }

    const projCount = Number((await pool.query('SELECT COUNT(*) AS count FROM projects')).rows[0].count);
    if (projCount === 0) {
      for (const p of SEED_PROJECTS) {
        await pool.query(
          `INSERT INTO projects (title, summary, description, category, tech_stack, github_url, live_url, featured, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [p.title, p.summary, p.description, p.category, p.tech_stack, p.github_url, p.live_url, p.featured, now]
        );
      }
    }
  }

  return {
    engine: 'PostgreSQL',
    init,
    close: () => pool.end(),
    getProfile: async () => (await pool.query('SELECT * FROM profile WHERE id = 1')).rows[0],
    updateProfile: async (data) => {
      const now = new Date().toISOString();
      const res = await pool.query(
        `UPDATE profile
         SET full_name = $1, headline = $2, bio = $3, location = $4, email = $5, github_url = $6, linkedin_url = $7, resume_url = $8, updated_at = $9
         WHERE id = 1 RETURNING *`,
        [
          data.full_name,
          data.headline,
          data.bio,
          data.location,
          data.email,
          data.github_url,
          data.linkedin_url,
          data.resume_url,
          now
        ]
      );
      return res.rows[0];
    },
    listSkills: async () => (await pool.query('SELECT * FROM skills ORDER BY level DESC, id ASC')).rows,
    createSkill: async ({ name, category, level }) => {
      const now = new Date().toISOString();
      const res = await pool.query(
        'INSERT INTO skills (name, category, level, created_at) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, category, level, now]
      );
      return res.rows[0];
    },
    deleteSkill: async (id) => {
      const res = await pool.query('DELETE FROM skills WHERE id = $1', [id]);
      return res.rowCount > 0;
    },
    listProjects: async () => (await pool.query('SELECT * FROM projects ORDER BY id DESC')).rows,
    createProject: async (data) => {
      const now = new Date().toISOString();
      const res = await pool.query(
        `INSERT INTO projects (title, summary, description, category, tech_stack, github_url, live_url, featured, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          data.title,
          data.summary,
          data.description,
          data.category,
          data.tech_stack,
          data.github_url,
          data.live_url,
          data.featured ?? 1,
          now
        ]
      );
      return res.rows[0];
    },
    updateProject: async (id, data) => {
      const res = await pool.query(
        `UPDATE projects
         SET title = $1, summary = $2, description = $3, category = $4, tech_stack = $5, github_url = $6, live_url = $7
         WHERE id = $8 RETURNING *`,
        [
          data.title,
          data.summary,
          data.description,
          data.category,
          data.tech_stack,
          data.github_url,
          data.live_url,
          id
        ]
      );
      return res.rows[0] || null;
    },
    deleteProject: async (id) => {
      const res = await pool.query('DELETE FROM projects WHERE id = $1', [id]);
      return res.rowCount > 0;
    },
    listMessages: async () => (await pool.query('SELECT * FROM messages ORDER BY id DESC')).rows,
    createMessage: async (data) => {
      const now = new Date().toISOString();
      const res = await pool.query(
        'INSERT INTO messages (sender_name, sender_email, subject, body, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [data.sender_name, data.sender_email, data.subject, data.body, now]
      );
      return res.rows[0];
    }
  };
}

function createDatabase(options = {}) {
  const dbUrl = options.databaseUrl !== undefined ? options.databaseUrl : config.databaseUrl;
  const sqlitePath = options.sqlitePath !== undefined ? options.sqlitePath : config.sqlitePath;

  if (dbUrl) {
    return createPostgresAdapter(dbUrl);
  }
  return createSqliteAdapter(sqlitePath);
}

module.exports = { createDatabase };
