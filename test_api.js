const KEY1 = 'AIzaSyAyXMT3q8IwyEIFbxCic3Z1wactpoONIBo'; // from india_ai_hackathon
const KEY2 = 'AIzaSyDVekqdzouDYbwuDGUSWD41vQm0fl03ip8'; // from outlook_jira_bot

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
      console.log(`[TEST ${name}] FAILED: ${body.substring(0, 200)}`);
      return false;
    }
  } catch (err) {
    console.log(`[TEST ${name}] ERROR: ${err.message}`);
    return false;
  }
}

async function run() {
  console.log("Starting API Key validation...");
  await testKey("INDIA_AI_KEY", KEY1);
  await testKey("JIRA_BOT_KEY", KEY2);
}

run();
