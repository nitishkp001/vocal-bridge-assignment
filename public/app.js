class VoiceToTextApp {
    constructor() {
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.audioBlob = null;
        this.isRecording = false;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.animationId = null;

        this.initializeElements();
        this.initializeEventListeners();
    }

    initializeElements() {
        this.elements = {
            recordBtn: document.getElementById('recordBtn'),
            recordBtnText: document.getElementById('recordBtnText'),
            stopBtn: document.getElementById('stopBtn'),
            sendBtn: document.getElementById('sendBtn'),
            audioFile: document.getElementById('audioFile'),
            visualizer: document.getElementById('visualizer'),
            responseSection: document.getElementById('responseSection'),
            transcriptionText: document.getElementById('transcriptionText'),
            responseText: document.getElementById('responseText'),
            responseAudio: document.getElementById('responseAudio'),
            interactionDetails: document.getElementById('interactionDetails'),
            status: document.getElementById('status'),
            client: document.getElementById('client'),
            sttProvider: document.getElementById('sttProvider'),
            llmProvider: document.getElementById('llmProvider')
        };
    }

    initializeEventListeners() {
        this.elements.recordBtn.addEventListener('click', () => this.toggleRecording());
        this.elements.stopBtn.addEventListener('click', () => this.stopRecording());
        this.elements.sendBtn.addEventListener('click', () => this.sendAudio());
        this.elements.audioFile.addEventListener('change', (e) => this.handleFileUpload(e));
    }

    async toggleRecording() {
        if (!this.isRecording) {
            await this.startRecording();
        } else {
            this.stopRecording();
        }
    }

    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Set up audio context for visualization
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            this.microphone.connect(this.analyser);
            this.analyser.fftSize = 256;

            // Set up media recorder
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };

            this.mediaRecorder.onstop = () => {
                this.audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
                this.elements.sendBtn.disabled = false;
                this.showStatus('Recording completed. Ready to send!', 'success');
            };

            this.mediaRecorder.start();
            this.isRecording = true;

            // Update UI
            this.elements.recordBtn.classList.add('btn-recording');
            this.elements.recordBtnText.textContent = '🔴 Recording...';
            this.elements.stopBtn.disabled = false;
            this.elements.audioFile.disabled = true;

            // Start visualization
            this.startVisualization();

            this.showStatus('Recording started... Speak clearly!', 'info');

        } catch (error) {
            console.error('Error accessing microphone:', error);
            this.showStatus('Error: Could not access microphone. Please check permissions.', 'error');
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            this.isRecording = false;

            // Stop visualization
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }

            // Update UI
            this.elements.recordBtn.classList.remove('btn-recording');
            this.elements.recordBtnText.textContent = '🎤 Start Recording';
            this.elements.stopBtn.disabled = true;
            this.elements.audioFile.disabled = false;

            // Reset visualizer
            this.elements.visualizer.innerHTML = '<div style="color: #999;">Audio visualizer will appear here</div>';
        }
    }

    startVisualization() {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            this.animationId = requestAnimationFrame(draw);

            this.analyser.getByteFrequencyData(dataArray);

            // Create visualizer bars
            const barCount = 30;
            const step = Math.floor(bufferLength / barCount);
            let html = '';

            for (let i = 0; i < barCount; i++) {
                const value = dataArray[i * step];
                const height = (value / 255) * 50 + 5;
                html += `<div class="visualizer-bar" style="height: ${height}px;"></div>`;
            }

            this.elements.visualizer.innerHTML = html;
        };

        draw();
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (file) {
            this.audioBlob = file;
            this.elements.sendBtn.disabled = false;
            this.showStatus(`Audio file "${file.name}" loaded. Ready to send!`, 'success');
        }
    }

    async sendAudio() {
        if (!this.audioBlob) {
            this.showStatus('No audio to send. Please record or upload audio first.', 'error');
            return;
        }

        this.elements.sendBtn.disabled = true;
        this.showStatus('Processing audio... <span class="loading"></span>', 'info');

        const formData = new FormData();
        formData.append('audio', this.audioBlob);
        formData.append('client', this.elements.client.value);
        formData.append('sttProvider', this.elements.sttProvider.value);
        formData.append('llmProvider', this.elements.llmProvider.value);

        try {
            const response = await fetch('/api/process-audio', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            this.displayResults(result);

        } catch (error) {
            console.error('Error processing audio:', error);
            this.showStatus(`Error: ${error.message}`, 'error');
        } finally {
            this.elements.sendBtn.disabled = false;
        }
    }

    displayResults(result) {
        this.elements.transcriptionText.textContent = result.transcription || 'No transcription available';
        this.elements.responseText.textContent = result.response || 'No response generated';

        // Display interaction details
        const details = `
            <strong>Provider:</strong> ${result.sttProvider}<br>
            <strong>LLM Provider:</strong> ${result.llmProvider}<br>
            <strong>Client:</strong> ${result.client}<br>
            <strong>Processing Time:</strong> ${result.processingTime}ms<br>
            <strong>Timestamp:</strong> ${new Date(result.timestamp).toLocaleString()}
        `;
        this.elements.interactionDetails.innerHTML = details;

        // Handle response audio if available
        if (result.responseAudio) {
            this.elements.responseAudio.src = result.responseAudio;
            this.elements.responseAudio.style.display = 'block';
        } else {
            this.elements.responseAudio.style.display = 'none';
        }

        // Show response section
        this.elements.responseSection.classList.add('active');

        this.showStatus('Audio processed successfully!', 'success');
    }

    showStatus(message, type = 'info') {
        const className = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
        this.elements.status.innerHTML = `<div class="${className}">${message}</div>`;

        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                this.elements.status.innerHTML = '';
            }, 5000);
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new VoiceToTextApp();
});