import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

// Load variables from .env
dotenv.config();

process.on('unhandledRejection', (err) => {
  console.error("🔥 Unhandled rejection:", err);
  process.exit(1);
});

const seedModelDetails = async () => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  // Fallback map so it definitely authenticates properly
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing Supabase keys in .env!");
    process.exit(1);
  }

  // Bind to Database
  const supabase = createClient(supabaseUrl, supabaseKey);

  console.log("📂 1. Fetching all existing models from Supabase 'models' table...");
  
  const { data: models, error: fetchError } = await supabase
    .from('models')
    .select('*');

  if (fetchError) {
    console.error("❌ Failed to fetch models:", fetchError.message);
    process.exit(1);
  }

  if (!models || models.length === 0) {
    console.log("⚠️ No models found in database to seed.");
    return;
  }

  console.log(`🚀 Found ${models.length} models. Transforming data schemas...`);

  // 2. Map existing flat data into the new highly-relational model_details schema
  const detailsPayload = models
    .filter(model => model.uuid) // Strictly require UUID since it's the schema foreign key
    .map(model => {
      // Intelligently parse array fields
      const useCasesArray = Array.isArray(model.useCases) ? model.useCases : 
                           (typeof model.useCases === 'string' ? [model.useCases] : ["General generation"]);
                           
      const strengthsArray = Array.isArray(model.capabilities) ? model.capabilities : 
                            (typeof model.capabilities === 'string' ? [model.capabilities] : ["Dynamic output"]);

      return {
        model_id: model.uuid,  // Native FOREIGN KEY hook
        overview: model.overview || model.description || `${model.name} provides advanced AI inference processing.`,
        architecture: (model.tags && typeof model.tags[0] === 'string') ? model.tags[0] : "Transformer-based",
        use_cases: useCasesArray,
        strengths: strengthsArray,
        limitations: ["Quality highly dependent on context window parameters and hardware layout."],
        api_available: model.isFree === false ? true : false,
        documentation_url: `https://google.com/search?q=${encodeURIComponent(model.name + " API documentation")}`
      };
    });

  console.log(`📦 Payload structured. Saving snapshot to local JSON for inspection...`);
  
  // Save an offline copy so you can see exactly what gets injected
  fs.writeFileSync('./model_details_snapshot.json', JSON.stringify(detailsPayload, null, 2));

  console.log(`🚢 Initiating Bulk Insert of ${detailsPayload.length} rows into 'model_details'...`);

  // 3. Seed precisely into the relational table
  // Note: We use .insert instead of .upsert because your schema doesn't mark model_id as UNIQUE explicitly.
  const { data, error: insertError } = await supabase
    .from('model_details')
    .insert(detailsPayload);

  if (insertError) {
    console.error("❌ Insertion into model_details Failed!");
    console.error("Supabase Error Details:", insertError.message, insertError.details);
    process.exit(1);
  }

  console.log("✅ Successfully mapped and seeded all relational data into model_details!");
  console.log("You can safely re-enable `.select('*, model_details(*)')` in your React frontend API!");
};

// Execute
seedModelDetails();
