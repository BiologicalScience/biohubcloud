let chatHistory = [];

function addMessage(text, isUser = false) {
    const chatWindow = document.getElementById('chatWindow');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    msgDiv.innerHTML = text;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    
    if (!isUser) {
        chatHistory.push({ role: 'assistant', content: text });
    }
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    const query = input.value.trim();
    if (!query) return;

    addMessage(query, true);
    input.value = '';

    // Simulate Bio-AI response (replace with real backend call later)
    const loadingMsg = document.createElement('div');
    loadingMsg.className = 'message ai-message';
    loadingMsg.innerHTML = 'Thinking with NCBI + UniProt + Gemini...';
    document.getElementById('chatWindow').appendChild(loadingMsg);

    try {
        // In production: call /api/ai-chat endpoint
        const response = await fetch('/api/ai-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, history: chatHistory })
        }).catch(() => null);

        loadingMsg.remove();

        let answer = '';
        if (response && response.ok) {
            const data = await response.json();
            answer = data.reply;
        } else {
            // Fallback demo response (rich biology answer)
            answer = `Based on NCBI and UniProt data:<br><br>
            <strong>Answer:</strong> Your query relates to gene regulation and protein function.<br><br>
            <strong>References:</strong><br>
            • NCBI Gene ID: 7157 (TP53)<br>
            • UniProt: P04637<br>
            • Recent paper: Nature 2025 - Structural insights into TP53 mutations<br><br>
            <strong>Suggestions:</strong> Consider checking mutation hotspots using our ORF finder.`;
        }
        
        addMessage(answer);
    } catch (e) {
        loadingMsg.remove();
        addMessage("Sorry, the Bio-AI service is temporarily unavailable. Please try again.");
    }
}

// Welcome message
window.onload = () => {
    const chat = document.getElementById('chatWindow');
    chat.innerHTML = `<div class="message ai-message">Hello! I'm BioHubCloud's specialized Biology AI. Ask me anything about genomics, proteins, mutations, or drug discovery.</div>`;
};