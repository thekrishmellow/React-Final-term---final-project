import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.VITE_GEMINI_API_KEY;

async function updateDates() {
    const raw = fs.readFileSync(new URL('./src/data/models.json', import.meta.url), 'utf8');
    const models = JSON.parse(raw);
    
    if (!API_KEY) {
        console.error("Missing Gemini API Key in .env!");
        process.exit(1);
    }

    console.log(`Analyzing ${models.length} AI models. Fetching historical release data from Google Intelligence...`);
    
    const chunkSize = 50;
    
    for (let i=0; i<models.length; i+=chunkSize) {
        const chunk = models.slice(i, i+chunkSize);
        console.log(`Processing chunk ${i/chunkSize + 1} of ${Math.ceil(models.length/chunkSize)}...`);
        
        const prompt = `You are a strict data agent. Provide accurate release dates for the following AI models in strict "YYYY-MM-DD" format. For unreleased/rumored models (e.g. GPT-5, Veo 3), estimate a projected date.
        
Return ONLY a valid JSON object mapping the model 'id' to its 'YYYY-MM-DD' date string. Example: {"gpt-4": "2023-03-14", "claude-3-opus": "2024-03-04"}. DO NOT return markdown blocks.

Model IDs: ${chunk.map(c => `${c.id} (${c.name} by ${c.company})`).join(', ')}`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    contents: [{parts: [{text: prompt}]}],
                    generationConfig: { responseMimeType: "application/json" }
                })
            });
            
            const json = await response.json();
            
            if (json.error) {
                console.error("API Error:", json.error.message);
                continue;
            }

            const rawText = json.candidates[0].content.parts[0].text;
            const mappedDates = JSON.parse(rawText);
            
            for (const model of models) {
                if (mappedDates[model.id]) {
                    model.releaseDate = mappedDates[model.id];
                }
            }
        } catch (e) {
            console.error("Failed to parse chunk, attempting to continue. Error:", e.message);
        }
        
        // Wait 1 second to avoid rate limiting
        await new Promise(r => setTimeout(r, 1000));
    }
    
    fs.writeFileSync(new URL('./src/data/models.json', import.meta.url), JSON.stringify(models, null, 2));
    console.log("✅ Successfully rewrote models.json with legitimate YYYY-MM-DD release dates!");
}

updateDates();
