// Netlify serverless function: proxies chat requests to Claude so the
// Anthropic API key never has to live in the browser.
//
// Setup:
// 1. Get an API key from https://console.anthropic.com
// 2. In Netlify: Site settings -> Environment variables -> add
//    ANTHROPIC_API_KEY = your key
// 3. Deploy (functions only work via Netlify CLI or a git-connected site,
//    not the drag-and-drop /drop uploader)

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  try {
    const { system, messages } = JSON.parse(event.body);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system,
        messages,
      }),
    });

    const data = await response.json();
    return {
      statusCode: response.status,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Proxy error', details: String(err) }),
    };
  }
};
