const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static('.'));

// API endpoint for generating facts
app.post('/api/generate-fact', async (req, res) => {
    try {
        // Add timeout for faster response
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            signal: controller.signal,
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': req.headers.origin || 'http://localhost:3000',
                'X-Title': process.env.APP_NAME || 'MindBlow Facts'
            },
            body: JSON.stringify({
                model: process.env.OPENROUTER_MODEL || 'anthropic/claude-3-haiku',
                messages: [
                    {
                        role: "system",
                        content: "You are a viral content creator specializing in mind-blowing facts. Generate shocking, weird, exciting facts that people will immediately want to share. Make facts concise (under 60 words), accurate, and absolutely fascinating. Always end with an exclamation mark! Use plain text only, no markdown formatting."
                    },
                    {
                        role: "user",
                        content: req.body.prompt
                    }
                ],
                max_tokens: 80, // Reduced for faster response
                temperature: parseFloat(process.env.OPENROUTER_TEMPERATURE) || 0.9
            })
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        let fact = data.choices[0].message.content.trim();
        
        // Clean up any markdown formatting
        fact = fact.replace(/\*\*/g, '') // Remove bold markdown
                   .replace(/\*/g, '')   // Remove italic markdown
                   .replace(/#/g, '')     // Remove headers
                   .replace(/`/g, '')     // Remove code formatting
                   .replace(/\n+/g, ' ') // Replace newlines with spaces
                   .trim();
        
        res.json({ success: true, fact: fact });
        
    } catch (error) {
        console.error('Error generating fact:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 MindBlow Facts server running on http://localhost:${PORT}`);
    console.log(`📝 Using model: ${process.env.OPENROUTER_MODEL || 'anthropic/claude-3-haiku'}`);
    console.log(`🌡️ Temperature: ${process.env.OPENROUTER_TEMPERATURE || 0.9}`);
});