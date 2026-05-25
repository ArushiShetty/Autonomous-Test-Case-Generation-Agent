const USER_KEY = 'AIzaSyB_A6ZmoFtjHxd97AVCDaHRaOECI-yeGLI';

async function testKey(name, key) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Hello, reply with "OK".' }] }]
      })
    });
    const status = res.status;
    const body = await res.text();
    console.log(`[TEST ${name}] Status: ${status}`);
    if (status === 200) {
      console.log(`[TEST ${name}] SUCCESS: Key is active and working!`);
      return true;
    } else {
      console.log(`[TEST ${name}] FAILED: ${body}`);
      return false;
    }
  } catch (err) {
    console.log(`[TEST ${name}] ERROR: ${err.message}`);
    return false;
  }
}

async function run() {
  console.log("Starting user API Key validation...");
  await testKey("USER_GEMINI_KEY", USER_KEY);
}

run();
