import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// Ensure script fails on error
process.on('unhandledRejection', (err) => {
  console.error("Unhandled rejection:", err);
  process.exit(1);
});

const uploadData = async () => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ Missing Supabase keys in .env!");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  console.log("📂 Reading local models.json...");
  const rawData = fs.readFileSync(new URL('./src/data/models.json', import.meta.url), 'utf-8');
  const models = JSON.parse(rawData);
  
  console.log(`🚀 Found ${models.length} models. Beginning bulk insert to 'models' table...`);
  
  // Clean up data for Postgres mapping, e.g. mapping camelCase to snake_case? 
  // We'll insert the JSON directly if columns match the JSON keys.
  
  // Since data might be large, we'll try an upsert or array insert.
  const { data, error } = await supabase
    .from('models')
    .upsert(models, { onConflict: 'id' });
    
  if (error) {
    console.error("❌ Insertion Failed!");
    console.error("Supabase Error Details:", error.message, error.details, error.hint);
    console.log(`\n⚠️ Make sure you have created the 'models' table in your Supabase SQL editor with these columns!
  CREATE TABLE models (
    id TEXT PRIMARY KEY,
    name TEXT,
    company TEXT,
    "releaseDate" TEXT,
    tags JSONB,
    description TEXT,
    category TEXT,
    "isFree" BOOLEAN,
    overview TEXT,
    capabilities JSONB,
    "useCases" JSONB,
    logo TEXT
  );
  -- And disable RLS for direct inserts (or set up a policy)
  ALTER TABLE models DISABLE ROW LEVEL SECURITY;
    `);
    process.exit(1);
  }

  console.log("✅ Successfully inserted all models into Supabase!");
};

uploadData();
