import 'dotenv/config';

// Direct test using the REST API to see what happens
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;

console.log('Testing with anon key...');
console.log('URL:', url);
console.log('Key prefix:', key?.substring(0, 30));

// Manual fetch to Supabase REST API
const resp = await fetch(`${url}/rest/v1/interests?select=id,label&limit=3`, {
  headers: {
    'apikey': key,
    'Authorization': `Bearer ${key}`,
  }
});
const data = await resp.json();
console.log('REST response:', JSON.stringify(data).substring(0, 300));

// Now test with service role
const srKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
console.log('\nTesting with service role key...');
const resp2 = await fetch(`${url}/rest/v1/interests?select=id,label&limit=3`, {
  headers: {
    'apikey': srKey,
    'Authorization': `Bearer ${srKey}`,
  }
});
const data2 = await resp2.json();
console.log('SR REST response:', JSON.stringify(data2).substring(0, 300));
