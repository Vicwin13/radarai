/**
 * End-to-end API test for RadarAI.
 * Run while the server is running: node test/api-test.js
 */
const BASE = 'http://localhost:5000';

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '✅' : '❌'} ${name}${detail ? ' — ' + detail : ''}`);
};

const post = (path, body, token) =>
  fetch(BASE + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

const get = (path, token) =>
  fetch(BASE + path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));

(async () => {
  console.log('\n🧪 RadarAI API — End-to-End Test\n' + '='.repeat(40));

  // 1. Health
  const health = await get('/');
  check('Health check', health.status === 200);

  // 2. Login
  const login = await post('/api/auth/login', {
    email: 'demo@radarai.com',
    password: 'password123',
  });
  const token = login.json?.data?.token;
  check('Login returns token', login.status === 200 && !!token);

  // 3. Login with wrong password
  const badLogin = await post('/api/auth/login', {
    email: 'demo@radarai.com',
    password: 'wrongpassword',
  });
  check('Wrong password rejected (401)', badLogin.status === 401);

  // 4. Submit tool without token
  const noAuthSubmit = await post('/api/tools', {
    name: 'Unauthorized Tool',
    description: 'Should fail',
    category: 'Writing',
    link: 'https://example.com',
  });
  check('Submit without token blocked (401)', noAuthSubmit.status === 401);

  // 5. Submit new tool (authorized) — unique name via timestamp
  const toolName = 'Gamma ' + Date.now();
  const submit = await post(
    '/api/tools',
    {
      name: toolName,
      description: 'AI presentation generator that turns prompts into polished decks.',
      category: 'Productivity',
      link: 'https://gamma.app',
    },
    token
  );
  const newToolId = submit.json?.data?._id;
  check('Submit tool (201)', submit.status === 201 && !!newToolId, `id=${newToolId}`);

  // 6. Duplicate tool name rejected
  const dup = await post(
    '/api/tools',
    {
      name: toolName,
      description: 'duplicate',
      category: 'Productivity',
      link: 'https://gamma.app',
    },
    token
  );
  check('Duplicate tool name rejected (409)', dup.status === 409);

  // 7. New tool appears at top of Recent
  const recent = await get('/api/tools/recent');
  const topRecent = recent.json?.data?.[0];
  check(
    'New tool appears first in Recent',
    recent.status === 200 && topRecent?.name === toolName,
    `top=${topRecent?.name}`
  );

  // 8. Recent is sorted newest-first
  const dates = (recent.json?.data || []).map((t) => new Date(t.createdAt).getTime());
  const sorted = dates.every((d, i) => i === 0 || dates[i - 1] >= d);
  check('Recent sorted newest-first', sorted);

  // 9. Upvote the new tool
  const upvote = await post(`/api/tools/${newToolId}/upvote`, null, token);
  check('Upvote increments count', upvote.status === 200 && upvote.json?.data?.upvoteCount === 1);

  // 10. Double upvote does not increment
  const upvote2 = await post(`/api/tools/${newToolId}/upvote`, null, token);
  check(
    'Second upvote not counted (already voted)',
    upvote2.status === 200 && upvote2.json?.data?.alreadyVoted === true && upvote2.json?.data?.upvoteCount === 1
  );

  // 11. Upvote nonexistent tool
  const upvote404 = await post('/api/tools/000000000000000000000000/upvote', null, token);
  check('Upvote nonexistent tool → 404', upvote404.status === 404);

  // 12. Popular sorted by upvoteCount desc
  const popular = await get('/api/tools/popular');
  const counts = (popular.json?.data || []).map((t) => t.upvoteCount);
  const popSorted = counts.every((c, i) => i === 0 || counts[i - 1] >= c);
  check(
    'Popular sorted by upvotes desc',
    popular.status === 200 && popSorted,
    `top=${popular.json?.data?.[0]?.name} (${counts[0]} votes)`
  );

  // 13. Related for existing tool (Midjourney = Image Generation)
  const midjourney = popular.json?.data?.find((t) => t.name === 'Midjourney') || (await get('/api/tools/recent'));
  // find Midjourney id from recent list instead
  const all = await get('/api/tools/recent?limit=50');
  const mj = all.json.data.find((t) => t.name === 'Midjourney');
  const related1 = await get(`/api/tools/${mj._id}/related`);
  const rel1Names = related1.json?.data?.relatedTools?.map((t) => t.name);
  const allImgGen = rel1Names.every((n) =>
    ['Leonardo AI', 'Playground AI'].includes(n)
  );
  check(
    'Related (Midjourney) → Image Generation peers',
    related1.status === 200 &&
      rel1Names.length > 0 &&
      allImgGen &&
      !rel1Names.includes('Midjourney'),
    JSON.stringify(rel1Names)
  );

  // 14. Related for the NEW tool (Productivity) — different results
  const related2 = await get(`/api/tools/${newToolId}/related`);
  const rel2Names = related2.json?.data?.relatedTools?.map((t) => t.name);
  const overlap = rel1Names.filter((n) => rel2Names.includes(n));
  check(
    'Related (new tool) → Productivity peers, DIFFERENT results',
    related2.status === 200 &&
      rel2Names.length > 0 &&
      ['Notion AI', 'Otter.ai', 'Motion'].every((n) => rel2Names.includes(n)) &&
      overlap.length === 0,
    JSON.stringify(rel2Names)
  );

  // 15. Invalid token rejected
  const badToken = await post(
    '/api/tools',
    { name: 'X', description: 'x', category: 'Writing', link: 'https://x.com' },
    'invalid.token.here'
  );
  check('Invalid token rejected (401)', badToken.status === 401);

  // Summary
  const passed = results.filter((r) => r.pass).length;
  console.log('\n' + '='.repeat(40));
  console.log(`🎯 RESULT: ${passed}/${results.length} tests passed`);
  process.exit(passed === results.length ? 0 : 1);
})();