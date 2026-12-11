const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

async function startTestServer(options = {}) {
  const { app, db } = await createApp({
    databaseUrl: '',
    sqlitePath: ':memory:',
    adminKey: options.adminKey ?? ''
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await db.close();
    }
  };
}

test('GET /api/health and /api/portfolio return seeded SQLite data', async () => {
  const srv = await startTestServer();
  try {
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.engine, 'SQLite');

    const portRes = await fetch(`${srv.baseUrl}/api/portfolio`);
    assert.equal(portRes.status, 200);
    const data = await portRes.json();
    assert.equal(data.profile.full_name, 'Saravana Selvi');
    assert.ok(data.skills.length >= 5);
    assert.ok(data.projects.length >= 3);
  } finally {
    await srv.close();
  }
});

test('CRUD operations for projects, skills, profile, and contact messages', async () => {
  const srv = await startTestServer();
  try {
    // Create project
    const createProj = await fetch(`${srv.baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Cloud App',
        summary: 'Sample summary',
        description: 'Sample detailed description',
        category: 'Full-Stack',
        tech_stack: 'HTML, CSS, Express, PostgreSQL',
        github_url: 'https://github.com/saravanaselvi2008-dotcom/test-app'
      })
    });
    assert.equal(createProj.status, 201);
    const createdProj = (await createProj.json()).project;
    assert.equal(createdProj.title, 'Test Cloud App');

    // Update project
    const updateProj = await fetch(`${srv.baseUrl}/api/projects/${createdProj.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Cloud App v2',
        summary: 'Updated summary',
        description: 'Updated description',
        category: 'Full-Stack',
        tech_stack: 'HTML, CSS, Express, PostgreSQL'
      })
    });
    assert.equal(updateProj.status, 200);
    assert.equal((await updateProj.json()).project.title, 'Test Cloud App v2');

    // Delete project
    const delProj = await fetch(`${srv.baseUrl}/api/projects/${createdProj.id}`, {
      method: 'DELETE'
    });
    assert.equal(delProj.status, 200);

    // Create and delete skill
    const createSkill = await fetch(`${srv.baseUrl}/api/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Docker', category: 'Tools', level: 78 })
    });
    assert.equal(createSkill.status, 201);
    const skillId = (await createSkill.json()).skill.id;

    const delSkill = await fetch(`${srv.baseUrl}/api/skills/${skillId}`, {
      method: 'DELETE'
    });
    assert.equal(delSkill.status, 200);

    // Contact message validation & persistence
    const badMsg = await fetch(`${srv.baseUrl}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_name: 'Alice',
        sender_email: 'not-an-email',
        subject: 'Hi',
        body: 'Hello'
      })
    });
    assert.equal(badMsg.status, 400);

    const goodMsg = await fetch(`${srv.baseUrl}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_name: 'Alice',
        sender_email: 'alice@example.com',
        subject: 'Collaboration',
        body: 'Great portfolio!'
      })
    });
    assert.equal(goodMsg.status, 201);

    const msgsRes = await fetch(`${srv.baseUrl}/api/messages`);
    const msgsData = await msgsRes.json();
    assert.equal(msgsData.messages.length, 1);
    assert.equal(msgsData.messages[0].sender_email, 'alice@example.com');
  } finally {
    await srv.close();
  }
});

test('ADMIN_KEY protects write endpoints when configured', async () => {
  const srv = await startTestServer({ adminKey: 'secret123' });
  try {
    const unauthorized = await fetch(`${srv.baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Blocked',
        summary: 's',
        description: 'd',
        tech_stack: 'js'
      })
    });
    assert.equal(unauthorized.status, 401);

    const authorized = await fetch(`${srv.baseUrl}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': 'secret123'
      },
      body: JSON.stringify({
        title: 'Allowed',
        summary: 's',
        description: 'd',
        tech_stack: 'js'
      })
    });
    assert.equal(authorized.status, 201);
  } finally {
    await srv.close();
  }
});
