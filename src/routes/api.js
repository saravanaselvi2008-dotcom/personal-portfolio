const express = require('express');

function cleanString(value, maxLength = 500) {
  return String(value ?? '').trim().slice(0, maxLength);
}

function parsePositiveId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function createApiRouter(db, options = {}) {
  const router = express.Router();
  const adminKey = (options.adminKey || '').trim();

  function requireAdmin(req, res, next) {
    if (!adminKey) return next();
    const provided = req.get('x-admin-key') || '';
    if (provided !== adminKey) {
      return res.status(401).json({ error: 'Invalid or missing admin key.' });
    }
    return next();
  }

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      engine: db.engine,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/portfolio', async (_req, res, next) => {
    try {
      const [profile, skills, projects] = await Promise.all([
        db.getProfile(),
        db.listSkills(),
        db.listProjects()
      ]);
      res.json({
        engine: db.engine,
        requiresAdminKey: Boolean(adminKey),
        profile,
        skills,
        projects
      });
    } catch (err) {
      next(err);
    }
  });

  // Profile
  router.put('/profile', requireAdmin, async (req, res, next) => {
    try {
      const full_name = cleanString(req.body.full_name, 120);
      const headline = cleanString(req.body.headline, 200);
      const bio = cleanString(req.body.bio, 1200);

      if (!full_name || !headline || !bio) {
        return res.status(400).json({ error: 'Name, headline, and bio are required.' });
      }

      const updated = await db.updateProfile({
        full_name,
        headline,
        bio,
        location: cleanString(req.body.location, 120),
        email: cleanString(req.body.email, 160),
        github_url: cleanString(req.body.github_url, 300),
        linkedin_url: cleanString(req.body.linkedin_url, 300),
        resume_url: cleanString(req.body.resume_url, 300)
      });
      res.json({ profile: updated });
    } catch (err) {
      next(err);
    }
  });

  // Skills
  router.get('/skills', async (_req, res, next) => {
    try {
      const skills = await db.listSkills();
      res.json({ skills });
    } catch (err) {
      next(err);
    }
  });

  router.post('/skills', requireAdmin, async (req, res, next) => {
    try {
      const name = cleanString(req.body.name, 80);
      const category = cleanString(req.body.category, 40) || 'Tools';
      const rawLevel = Number(req.body.level);
      const level = Number.isFinite(rawLevel) ? Math.min(100, Math.max(1, Math.round(rawLevel))) : 80;

      if (!name) {
        return res.status(400).json({ error: 'Skill name is required.' });
      }

      const skill = await db.createSkill({ name, category, level });
      res.status(201).json({ skill });
    } catch (err) {
      if (/unique|constraint/i.test(err.message)) {
        return res.status(409).json({ error: 'That skill already exists.' });
      }
      next(err);
    }
  });

  router.delete('/skills/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = parsePositiveId(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid skill id.' });

      const deleted = await db.deleteSkill(id);
      if (!deleted) return res.status(404).json({ error: 'Skill not found.' });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Projects
  router.get('/projects', async (_req, res, next) => {
    try {
      const projects = await db.listProjects();
      res.json({ projects });
    } catch (err) {
      next(err);
    }
  });

  router.post('/projects', requireAdmin, async (req, res, next) => {
    try {
      const title = cleanString(req.body.title, 150);
      const summary = cleanString(req.body.summary, 300);
      const description = cleanString(req.body.description, 3000);
      const tech_stack = cleanString(req.body.tech_stack, 400);

      if (!title || !summary || !description || !tech_stack) {
        return res.status(400).json({ error: 'Title, summary, description, and tech stack are required.' });
      }

      const project = await db.createProject({
        title,
        summary,
        description,
        category: cleanString(req.body.category, 40) || 'Full-Stack',
        tech_stack,
        github_url: cleanString(req.body.github_url, 300),
        live_url: cleanString(req.body.live_url, 300),
        featured: 1
      });
      res.status(201).json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.put('/projects/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = parsePositiveId(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid project id.' });

      const title = cleanString(req.body.title, 150);
      const summary = cleanString(req.body.summary, 300);
      const description = cleanString(req.body.description, 3000);
      const tech_stack = cleanString(req.body.tech_stack, 400);

      if (!title || !summary || !description || !tech_stack) {
        return res.status(400).json({ error: 'Title, summary, description, and tech stack are required.' });
      }

      const project = await db.updateProject(id, {
        title,
        summary,
        description,
        category: cleanString(req.body.category, 40) || 'Full-Stack',
        tech_stack,
        github_url: cleanString(req.body.github_url, 300),
        live_url: cleanString(req.body.live_url, 300)
      });
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      res.json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/projects/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = parsePositiveId(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid project id.' });

      const deleted = await db.deleteProject(id);
      if (!deleted) return res.status(404).json({ error: 'Project not found.' });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Contact messages
  router.get('/messages', requireAdmin, async (_req, res, next) => {
    try {
      const messages = await db.listMessages();
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  });

  router.post('/messages', async (req, res, next) => {
    try {
      const sender_name = cleanString(req.body.sender_name, 100);
      const sender_email = cleanString(req.body.sender_email, 160);
      const subject = cleanString(req.body.subject, 160);
      const body = cleanString(req.body.body, 2000);

      if (!sender_name || !sender_email || !subject || !body) {
        return res.status(400).json({ error: 'All contact fields are required.' });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender_email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }

      const message = await db.createMessage({ sender_name, sender_email, subject, body });
      res.status(201).json({ message });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createApiRouter };
