module.exports = (req, res) => {
  const keys = [];
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('GROQ_API_KEY') && v && !keys.includes(v)) {
      keys.push(v);
    }
  }
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(
    `window.__EKA_ENV__=${JSON.stringify({ GROQ_API_KEY: keys[0] || '', GROQ_API_KEYS: keys })};`
  );
};
