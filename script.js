
// ==========================================
// VIMAL PORTFOLIO - MAIN JAVASCRIPT
// ==========================================

console.log("Vimal Portfolio initialized!");

// ==========================================
// 1. PARTICLE BACKGROUND
// ==========================================

const canvas = document.createElement("canvas");
canvas.className = "particle-canvas";

const hero = document.querySelector(".hero");

if (hero) {
    hero.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let particles = [];

    function resizeCanvas() {
        canvas.width = hero.clientWidth;
        canvas.height = hero.clientHeight;
        createParticles();
    }

    function createParticles() {
        particles = [];

        const count = Math.min(
            100,
            Math.floor((canvas.width * canvas.height) / 12000)
        );

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5
            });
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((p, i) => {
            p.x += p.speedX;
            p.y += p.speedY;

            if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
            if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 229, 255, 0.8)";
            ctx.fill();

            particles.slice(i + 1).forEach(other => {
                const dx = p.x - other.x;
                const dy = p.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(other.x, other.y);
                    ctx.strokeStyle =
                        `rgba(0, 229, 255, ${0.15 * (1 - distance / 120)})`;
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(animateParticles);
    }

    resizeCanvas();
    animateParticles();

    window.addEventListener("resize", resizeCanvas);
}

// ==========================================
// 2. NAVIGATION
// ==========================================

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        console.log("Navigation:", link.textContent.trim());
    });
});

// ==========================================
// 3. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealElements = document.querySelectorAll(
    ".section, .skill-card, .project-card, .architecture-card"
);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(element => observer.observe(element));
}

// ==========================================
// 4. ACTIVE NAVIGATION HIGHLIGHT
// ==========================================

const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === `#${entry.target.id}`
                    );
                });
            }
        });
    }, { threshold: 0.35 });

    sections.forEach(section => sectionObserver.observe(section));
}

// ==========================================
// 5. AI CONVERSATION SESSION
// ==========================================

const AI_SESSION_ID =
    sessionStorage.getItem("vimalAI_session") ||
    `vimal-${Date.now()}-${Math.random().toString(36).slice(2)}`;

sessionStorage.setItem("vimalAI_session", AI_SESSION_ID);

// ==========================================
// 6. AI BACKEND CONNECTION
// ==========================================

async function sendMessageToAI(message) {
    try {
        const response = await fetch(
            "http://127.0.0.1:5001/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message,
                    session_id: AI_SESSION_ID
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return data.error || "Sorry, something went wrong.";
        }

        return data.reply || "I couldn't generate a response.";

    } catch (error) {
        console.error("AI connection error:", error);

        return "J.A.R.V.I.S. is currently offline. My AI backend is running locally and is not yet connected to this published website. Please explore my portfolio!";
    }
}

// ==========================================
// 7. VOICE INPUT
// ==========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        document.body.classList.add("ai-listening");
        document.body.classList.remove("ai-speaking");

        const status = document.getElementById("jarvis-status");

        if (status) {
            status.textContent = "J.A.R.V.I.S. LISTENING";
        }
    };

    recognition.onend = () => {
        document.body.classList.remove("ai-listening");

        const status = document.getElementById("jarvis-status");

        if (status) {
            status.textContent = "J.A.R.V.I.S. ONLINE";
        }
    };

    recognition.onresult = event => {
        const message = event.results[0][0].transcript;

        console.log("You said:", message);

        if (typeof window.handleAIMessage === "function") {
            window.handleAIMessage(message);
        }
    };

    recognition.onerror = event => {
        console.error("Voice recognition error:", event.error);
    };
}

function startVoiceInput() {
    if (!recognition) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }

    try {
        recognition.start();
    } catch (error) {
        console.error("Could not start voice recognition:", error);
    }
}

// ==========================================
// 8. AI VOICE RESPONSE
// ==========================================

function speakAIResponse(message) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    document.body.classList.remove("ai-listening");
    document.body.classList.add("ai-speaking");

    const status = document.getElementById("jarvis-status");

    if (status) {
        status.textContent = "J.A.R.V.I.S. SPEAKING";
    }

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    function resetSpeakingState() {
        document.body.classList.remove("ai-speaking");

        const currentStatus =
            document.getElementById("jarvis-status");

        if (currentStatus) {
            currentStatus.textContent = "J.A.R.V.I.S. ONLINE";
        }
    }

    speech.onend = resetSpeakingState;
    speech.onerror = resetSpeakingState;

    window.speechSynthesis.speak(speech);
}

// ==========================================
// 9. AI CHAT + JARVIS ORB
// ==========================================

(() => {
    const toggle = document.getElementById("ai-toggle");
    const chat = document.getElementById("ai-chat-window");
    const close = document.getElementById("ai-close");
    const input = document.getElementById("ai-input");
    const send = document.getElementById("ai-send");
    const messages = document.getElementById("ai-chat-messages");
    const mic = document.getElementById("ai-mic");
    const voiceToggle = document.getElementById("ai-voice-toggle");

    const status = document.getElementById("jarvis-status");

    if (!toggle || !chat || !input || !send || !messages) {
        console.error("AI chat HTML elements are missing.");
        return;
    }

    let voiceEnabled = true;

    // Update JARVIS status
    function updateStatus(message) {
        if (status) {
            status.textContent = message;
        }
    }

    // Stop all voice activity
    function stopVoiceActivity() {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        if (recognition) {
            try {
                recognition.abort();
            } catch (error) {
                console.log("Voice recognition already stopped.");
            }
        }

        document.body.classList.remove(
            "ai-speaking",
            "ai-listening"
        );

        updateStatus("J.A.R.V.I.S. ONLINE");
    }

    // Open chat
    toggle.addEventListener("click", () => {
        chat.classList.remove("ai-chat-hidden");

        updateStatus("J.A.R.V.I.S. ONLINE");

        input.focus();
    });

    // Close chat
    if (close) {
        close.addEventListener("click", () => {
            chat.classList.add("ai-chat-hidden");

            stopVoiceActivity();
        });
    }

    // Display messages
    function addMessage(message, className) {
        const div = document.createElement("div");

        div.className = className;
        div.textContent = message;

        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;

        return div;
    }

    // ======================================
    // SEND CHAT MESSAGE
    // ======================================

    async function sendChatMessage() {
        const message = input.value.trim();

        if (!message || send.disabled) {
            return;
        }

        // Display user's message
        addMessage(message, "ai-message ai-user-message");

        input.value = "";

        send.disabled = true;

        // Create animated typing indicator
        const typing = document.createElement("div");

        typing.className = "ai-message ai-bot-message ai-thinking";

        for (let i = 0; i < 3; i++) {
            typing.appendChild(document.createElement("span"));
        }

        messages.appendChild(typing);
        messages.scrollTop = messages.scrollHeight;

        try {
            // Get response from Ollama
            const reply = await sendMessageToAI(message);

            // Replace typing dots with AI response
            typing.className = "ai-message ai-bot-message";
            typing.textContent = reply;

            // Speak only if chat is open and voice is enabled
            if (
                voiceEnabled &&
                !chat.classList.contains("ai-chat-hidden")
            ) {
                speakAIResponse(reply);
            }

        } catch (error) {
            console.error("Chat error:", error);

            typing.className = "ai-message ai-bot-message";
            typing.textContent = "Sorry, something went wrong.";
        } finally {
            send.disabled = false;

            if (!chat.classList.contains("ai-chat-hidden")) {
                input.focus();
            }

            messages.scrollTop = messages.scrollHeight;
        }
    }

    // ======================================
    // SEND BUTTON
    // ======================================

    send.addEventListener("click", sendChatMessage);

    // ======================================
    // ENTER KEY
    // ======================================

    input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            sendChatMessage();
        }
    });

    // ======================================
    // MICROPHONE BUTTON
    // ======================================

    if (mic) {
        mic.addEventListener("click", () => {
            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }

            document.body.classList.remove("ai-speaking");

            startVoiceInput();
        });
    }

    // ======================================
    // VOICE ON / OFF
    // ======================================

    if (voiceToggle) {
        voiceToggle.addEventListener("click", () => {
            voiceEnabled = !voiceEnabled;

            voiceToggle.textContent =
                voiceEnabled ? "🔊" : "🔇";

            voiceToggle.title =
                voiceEnabled ? "Voice on" : "Voice off";

            if (!voiceEnabled) {
                stopVoiceActivity();
            }
        });
    }

    // ======================================
    // VOICE RECOGNITION TO CHAT
    // ======================================

    window.handleAIMessage = async function(message) {
        if (chat.classList.contains("ai-chat-hidden")) {
            chat.classList.remove("ai-chat-hidden");
        }

        input.value = message;

        await sendChatMessage();
    };

    console.log("Vimal JARVIS AI initialized successfully!");

})();

// ==========================================
// 10. MOBILE NAVIGATION
// ==========================================

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-links");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });
}

// ==========================================
// 11. INITIALIZATION
// ==========================================

console.log("All portfolio JavaScript modules loaded!");
