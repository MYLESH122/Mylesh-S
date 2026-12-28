require('dotenv').config();

const { createSupabaseClient, getAdminEmail } = require('./lib/supabase');
const { seedDatabase } = require('./seedData');

async function runSeed() {
  const email = getAdminEmail();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in .env to seed.');
  }

  const authClient = createSupabaseClient();
  const { data, error } = await authClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data || !data.session) {
    throw new Error(error ? error.message : 'Failed to authenticate admin user.');
  }

  console.log('Authenticated with Supabase for seeding.');
  const adminClient = createSupabaseClient(data.session.access_token);
  const inserted = await seedDatabase(adminClient);
  console.log('Seed summary:', inserted);
}

runSeed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
