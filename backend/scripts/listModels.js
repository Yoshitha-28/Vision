require('dotenv').config();

async function main() {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error('Missing API_KEY in environment.');
    process.exit(1);
  }
  const apiVersion = process.env.GOOGLE_API_VERSION || 'v1';

  try {
    const url = `https://generativelanguage.googleapis.com/${apiVersion}/models?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
    }
    const data = await res.json();
    const models = data.models || [];
    models.forEach(m => console.log(m.name));
    if (models.length === 0) console.log('No models returned.');
  } catch (err) {
    console.error('Failed to list models:', err?.message || err);
    process.exit(1);
  }
}

main();


