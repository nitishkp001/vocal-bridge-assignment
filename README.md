# Voice-to-Text API Demo

A comprehensive web application that demonstrates voice-to-text functionality with mock APIs for Speech-to-Text (STT), Large Language Models (LLM), and Text-to-Speech (TTS) services.

## 🚀 Features

### Core Functionality
- **Audio Recording**: Record audio directly from your browser using WebRTC
- **File Upload**: Upload pre-recorded audio files
- **Audio Visualization**: Real-time audio waveform visualization during recording
- **Mock STT Services**: Simulates Google Speech-to-Text, OpenAI Whisper, and Azure Speech
- **Mock LLM Services**: Simulates OpenAI GPT, Google Gemini, and rule-based responses
- **Client Configuration**: Different response personalities for different use cases
- **TTS Response**: Generate audio responses from text (mock implementation)
- **Interaction Logging**: Store and retrieve interaction history

### Provider Support
- **STT Providers**: Mock Google Speech-to-Text, OpenAI Whisper, Azure Speech Services
- **LLM Providers**: Mock OpenAI GPT-4, Google Gemini, Rule-based System
- **Client Types**: Default Bot, Banking Assistant, Healthcare Assistant

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Modern semantic markup
- **CSS3**: Responsive design with animations and transitions
- **Vanilla JavaScript**: No frameworks, pure Web APIs
- **Web Audio API**: Audio recording and visualization
- **MediaRecorder API**: Browser-based audio recording

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **Multer**: File upload handling
- **UUID**: Unique identifier generation

## 📦 Installation

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
npm start
```

5. Open your browser and navigate to `http://localhost:3002`

## 🔧 Usage

### Recording Audio
1. Select your preferred STT and LLM providers from the dropdowns
2. Choose a client configuration (Default, Banking, or Healthcare)
3. Click "Start Recording" to begin recording from your microphone
4. Click "Stop Recording" when finished
5. Click "Send for Processing" to transcribe and get AI responses

### Uploading Audio Files
1. Click "Or Upload Audio File" to select a pre-recorded audio file
2. Choose your preferred providers and client configuration
3. Click "Send for Processing"

### Viewing Results
- **Transcription**: See the speech-to-text result
- **AI Response**: Get contextual responses from the selected LLM
- **Audio Response**: Play the TTS-generated audio response
- **Interaction Details**: View processing time and metadata

## 🏗️ Architecture

### Frontend Flow
1. User records/uploads audio
2. Audio is captured as Blob or File object
3. FormData is prepared with audio and configuration
4. POST request sent to `/api/process-audio`
5. Response is displayed with transcription, AI response, and audio

### Backend Flow
1. Receive audio file and configuration
2. Process through selected STT service (mock)
3. Generate transcription
4. Send transcription to selected LLM service (mock)
5. Generate contextual response
6. Convert response to audio via TTS (mock)
7. Log interaction details
8. Return comprehensive response

## 📊 API Endpoints

### GET /api/health
Health check endpoint that returns server status and available services.

### GET /api/config
Returns configuration information about available providers and clients.

### GET /api/logs
Retrieves the last 20 interaction logs.

### POST /api/process-audio
Main endpoint for processing audio files.
- **Body**: multipart/form-data with audio file and configuration
- **Returns**: Transcription, AI response, audio response, and metadata

## 🧠 Mock Services

### STT Services
- **Mock Google**: Simulates Google Speech-to-Text API responses
- **Mock OpenAI**: Simulates OpenAI Whisper API responses
- **Mock Azure**: Simulates Azure Speech Services responses

### LLM Services
- **Mock OpenAI**: GPT-4 style responses with context awareness
- **Mock Google**: Gemini style responses with different personality
- **Rule-based**: Deterministic responses based on keyword matching

### Client Configurations
- **Default Bot**: General purpose assistant responses
- **Banking Assistant**: Banking and finance focused responses
- **Healthcare Assistant**: Medical and healthcare focused responses

## 📁 Project Structure

```
voice-to-text-api/
├── public/
│   ├── index.html          # Main HTML interface
│   └── app.js             # Frontend JavaScript application
├── data/
│   └── interactions.json  # Interaction logs (auto-created)
├── uploads/               # Temporary audio uploads (auto-created)
├── server.js              # Express.js backend server
├── package.json           # Project dependencies and scripts
└── README.md              # This file
```

## 🔮 Future Enhancements

### Real API Integration
- Replace mock services with actual API calls
- Add authentication for real services
- Implement rate limiting and error handling

### Additional Features
- Multi-language support
- Audio format conversion
- Real-time streaming transcription
- Voice activity detection
- Audio quality enhancement
- Export functionality for transcriptions

### Deployment
- Docker containerization
- Cloud deployment (AWS, Google Cloud, Azure)
- CI/CD pipeline setup
- Environment configuration management

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to enhance this demo application.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with modern Web APIs and Node.js
- Mock implementations demonstrate real-world API patterns
- Responsive design works on all modern browsers