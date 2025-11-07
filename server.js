const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('audio/')) {
            cb(null, true);
        } else {
            cb(new Error('Only audio files are allowed'), false);
        }
    }
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Create data directory for interaction logs
if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
}

// Mock STT Services
const mockSTTServices = {
    'mock-google': {
        name: 'Google Speech-to-Text',
        process: (audioFile) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    // Simulate different transcriptions based on audio "content"
                    const transcriptions = [
                        "What's my account balance?",
                        "Hello, I need help with my account",
                        "Can you tell me my current balance?",
                        "I'd like to check my account status",
                        "What is my balance please?"
                    ];
                    resolve(transcriptions[Math.floor(Math.random() * transcriptions.length)]);
                }, 1500);
            });
        }
    },
    'mock-openai': {
        name: 'OpenAI Whisper',
        process: (audioFile) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const transcriptions = [
                        "How much money do I have in my account?",
                        "I want to know my balance",
                        "Show me my account details",
                        "What's the status of my finances?",
                        "Can I get my account information?"
                    ];
                    resolve(transcriptions[Math.floor(Math.random() * transcriptions.length)]);
                }, 2000);
            });
        }
    },
    'mock-azure': {
        name: 'Azure Speech Services',
        process: (audioFile) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const transcriptions = [
                        "Account balance inquiry",
                        "Balance check request",
                        "Financial status needed",
                        "Need account information",
                        "Current balance please"
                    ];
                    resolve(transcriptions[Math.floor(Math.random() * transcriptions.length)]);
                }, 1200);
            });
        }
    }
};

// Mock LLM Services
const mockLLMServices = {
    'mock-openai': {
        name: 'OpenAI GPT-4',
        process: (text, client) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const responses = getClientResponses(client, 'openai');
                    resolve(responses[Math.floor(Math.random() * responses.length)]);
                }, 1000);
            });
        }
    },
    'mock-google': {
        name: 'Google Gemini',
        process: (text, client) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const responses = getClientResponses(client, 'gemini');
                    resolve(responses[Math.floor(Math.random() * responses.length)]);
                }, 1200);
            });
        }
    },
    'rule-based': {
        name: 'Rule-based System',
        process: (text, client) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    // Simple rule-based responses
                    const lowerText = text.toLowerCase();
                    let response = '';

                    if (lowerText.includes('balance') || lowerText.includes('money')) {
                        if (client === 'banking') {
                            response = "Your current account balance is $12,456.78. This includes your checking and savings accounts. Would you like more details about any specific account?";
                        } else if (client === 'healthcare') {
                            response = "I notice you're asking about balance, but this is a healthcare assistant. I can help you schedule appointments, check medication information, or find doctors.";
                        } else {
                            response = "Based on your query about balance, I can help you with account information. Your current balance is $8,234.56. Is there anything specific about your account you'd like to know?";
                        }
                    } else if (lowerText.includes('appointment') || lowerText.includes('schedule')) {
                        if (client === 'healthcare') {
                            response = "I can help you schedule an appointment. What type of appointment do you need? I can book with primary care, specialists, or for lab tests. What works best for your schedule?";
                        } else {
                            response = "I can help you schedule appointments or meetings. When would you like to schedule something, and what type of appointment do you need?";
                        }
                    } else if (lowerText.includes('help') || lowerText.includes('assist')) {
                        if (client === 'banking') {
                            response = "I'm here to help with your banking needs! I can assist with: checking balances, transferring funds, reviewing transactions, finding ATMs, and answering general banking questions. What would you like help with?";
                        } else if (client === 'healthcare') {
                            response = "Welcome to our healthcare assistant! I can help you: schedule appointments, find doctors, check medication information, get health tips, and answer basic medical questions. How can I assist you today?";
                        } else {
                            response = "I'm here to help! I can assist with various tasks including answering questions, providing information, and helping you navigate different services. What would you like help with?";
                        }
                    } else {
                        response = "Thank you for your message. I'm processing your request and will provide a helpful response based on your needs. Could you please provide more details about what you're looking for?";
                    }

                    resolve(response);
                }, 500);
            });
        }
    }
};

// Client-specific response configurations
function getClientResponses(client, provider) {
    const responses = {
        'banking': {
            'openai': [
                "Your current account balance is $12,456.78. This amount reflects all cleared transactions as of today. Would you like me to break down your balance by account type or show recent transactions?",
                "I can see your account balance is $12,456.78. You have $8,234.56 in checking and $4,222.22 in savings. Is there anything specific about your accounts you'd like to know?",
                "Your total account balance is $12,456.78. This is higher than last month by $234.56. Would you like to see a detailed transaction history or set up balance alerts?"
            ],
            'gemini': [
                "Based on your account information, your current balance is $12,456.78. This includes your primary checking account ($8,234.56) and savings account ($4,222.22). How can I help you manage your finances today?",
                "I've retrieved your account balance of $12,456.78. Your account is in good standing with no holds or restrictions. Would you like information about recent deposits or withdrawals?",
                "Your account balance shows $12,456.78 available. You have no pending transactions that would affect this amount. Is there anything specific about your account you need assistance with?"
            ]
        },
        'healthcare': {
            'openai': [
                "I understand you're asking about balance, but as a healthcare assistant, I can help you with medical appointments, prescription information, finding doctors, or general health questions. Would you like me to help you schedule an appointment?",
                "I'm here to assist with your healthcare needs. While I can't access financial information, I can help you schedule appointments, refill prescriptions, or find specialists. What would be most helpful for you today?",
                "As your healthcare assistant, I can help you book appointments, check medication schedules, find doctors in your network, or answer general health questions. How can I assist you with your healthcare needs today?"
            ],
            'gemini': [
                "I'm designed to help with healthcare-related tasks such as scheduling appointments, managing medications, and finding healthcare providers. I can also provide general health information and wellness tips. What healthcare service can I help you with?",
                "I'm your healthcare assistant! I can help you schedule appointments with doctors, get prescription refills, find medical specialists, and provide general health guidance. What would you like assistance with today?",
                "While I can't access financial information, I'm here to help with your healthcare journey. I can assist with appointment scheduling, medication management, finding providers, and answering general health questions. How may I help you?"
            ]
        },
        'default': {
            'openai': [
                "I can help you with that! Based on your query, I'm here to provide assistance and information. Could you please let me know more specifically what you'd like help with?",
                "Thank you for your message. I'm processing your request and here to help. What specific information or assistance are you looking for?",
                "I'm ready to assist you! I can help with various tasks and provide information based on your needs. What would you like me to help you with today?"
            ],
            'gemini': [
                "I understand you need assistance. I'm here to help with a wide range of topics and tasks. Could you provide more details about what you're looking for so I can provide the most helpful response?",
                "I'm ready to help! I can assist with information, guidance, and various tasks. What specific area would you like help with today?",
                "Thank you for reaching out. I'm here to provide assistance and support. Please let me know more about what you need, and I'll do my best to help you."
            ]
        }
    };

    return responses[client]?.[provider] || responses['default']['openai'];
}

// Simple TTS mock (generates audio data URL)
function generateMockTTS(text) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Create a simple data URL for a "mock" audio file
            // In a real implementation, this would call a TTS service
            const mockAudioData = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE';
            resolve(mockAudioData);
        }, 800);
    });
}

// Interaction logging system
function logInteraction(data) {
    const logEntry = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        ...data
    };

    // Read existing logs
    let logs = [];
    const logFile = 'data/interactions.json';

    if (fs.existsSync(logFile)) {
        try {
            const logData = fs.readFileSync(logFile, 'utf8');
            logs = JSON.parse(logData);
        } catch (error) {
            console.error('Error reading logs:', error);
        }
    }

    // Add new log entry
    logs.push(logEntry);

    // Keep only last 100 entries
    if (logs.length > 100) {
        logs = logs.slice(-100);
    }

    // Write back to file
    try {
        fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
    } catch (error) {
        console.error('Error writing logs:', error);
    }

    return logEntry.id;
}

// API Routes
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        services: {
            stt: Object.keys(mockSTTServices),
            llm: Object.keys(mockLLMServices),
            tts: 'mock'
        }
    });
});

app.get('/api/logs', (req, res) => {
    const logFile = 'data/interactions.json';

    if (fs.existsSync(logFile)) {
        try {
            const logData = fs.readFileSync(logFile, 'utf8');
            const logs = JSON.parse(logData);
            res.json({ success: true, logs: logs.slice(-20) }); // Return last 20 logs
        } catch (error) {
            res.status(500).json({ success: false, error: 'Error reading logs' });
        }
    } else {
        res.json({ success: true, logs: [] });
    }
});

app.get('/api/config', (req, res) => {
    res.json({
        success: true,
        config: {
            clients: [
                { id: 'default', name: 'Default Bot', description: 'General purpose assistant' },
                { id: 'banking', name: 'Banking Assistant', description: 'Banking and financial services' },
                { id: 'healthcare', name: 'Healthcare Assistant', description: 'Healthcare and medical services' }
            ],
            sttProviders: Object.keys(mockSTTServices).map(key => ({
                id: key,
                name: mockSTTServices[key].name
            })),
            llmProviders: Object.keys(mockLLMServices).map(key => ({
                id: key,
                name: mockLLMServices[key].name
            }))
        }
    });
});

app.post('/api/process-audio', upload.single('audio'), async (req, res) => {
    const startTime = Date.now();

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No audio file provided'
            });
        }

        const { client = 'default', sttProvider = 'mock-google', llmProvider = 'mock-openai' } = req.body;

        // Validate providers
        if (!mockSTTServices[sttProvider]) {
            return res.status(400).json({
                success: false,
                error: 'Invalid STT provider'
            });
        }

        if (!mockLLMServices[llmProvider]) {
            return res.status(400).json({
                success: false,
                error: 'Invalid LLM provider'
            });
        }

        // Process audio through STT
        console.log(`Processing audio with ${sttProvider}...`);
        const transcription = await mockSTTServices[sttProvider].process(req.file);

        // Generate response using LLM
        console.log(`Generating response with ${llmProvider}...`);
        const response = await mockLLMServices[llmProvider].process(transcription, client);

        // Generate TTS audio for response
        console.log('Generating TTS audio...');
        const responseAudio = await generateMockTTS(response);

        // Calculate processing time
        const processingTime = Date.now() - startTime;

        // Create result object
        const result = {
            success: true,
            transcription,
            response,
            responseAudio,
            sttProvider: mockSTTServices[sttProvider].name,
            llmProvider: mockLLMServices[llmProvider].name,
            client,
            processingTime,
            timestamp: new Date().toISOString(),
            audioInfo: {
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            }
        };

        // Log interaction
        const logId = logInteraction({
            client,
            sttProvider,
            llmProvider,
            transcription,
            response,
            processingTime,
            audioSize: req.file.size
        });

        result.logId = logId;

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json(result);

    } catch (error) {
        console.error('Error processing audio:', error);

        // Clean up uploaded file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Voice-to-Text API Server is running!`);
    console.log(`🌐 Server URL: http://localhost:${PORT}`);
    console.log(`📡 API Endpoints:`);
    console.log(`   GET  /api/health - Health check`);
    console.log(`   GET  /api/config - Configuration info`);
    console.log(`   GET  /api/logs - Interaction logs`);
    console.log(`   POST /api/process-audio - Process audio file`);
    console.log(`\n💡 Features:`);
    console.log(`   • Mock STT services (Google, OpenAI, Azure)`);
    console.log(`   • Mock LLM services (GPT, Gemini, Rule-based)`);
    console.log(`   • Client-specific responses`);
    console.log(`   • Interaction logging`);
    console.log(`   • TTS audio generation`);
    console.log(`\n🛑 Press Ctrl+C to stop the server\n`);
});

module.exports = app;