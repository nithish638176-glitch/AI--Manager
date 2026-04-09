document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('evaluation-form');
    const submitBtn = document.getElementById('submit-btn');
    const scoreDisplay = document.getElementById('final-score');
    const ratingDisplay = document.getElementById('final-rating');
    const aiOutput = document.getElementById('ai-output');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const connectionStatus = document.getElementById('connection-status');

    // Check Backend Connection Status
    async function checkConnection() {
        try {
            const res = await fetch("http://localhost:5000/api/health");
            if (res.ok) {
                statusDot.classList.remove('disconnected');
                statusDot.classList.add('connected');
                statusText.textContent = 'Backend Connected';
                connectionStatus.style.borderColor = 'rgba(74, 222, 128, 0.3)';
            } else {
                throw new Error("Server response not ok");
            }
        } catch (error) {
            console.error("Connection check failed:", error);
            statusDot.classList.add('disconnected');
            statusDot.classList.remove('connected');
            statusText.textContent = 'Not Connected';
            connectionStatus.style.borderColor = 'rgba(248, 113, 113, 0.3)';
        }
    }

    checkConnection(); // Run on load

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. Gather all inputs
        const name = document.getElementById('name').value;
        const tasksRaw = parseFloat(document.getElementById('tasks').value); // out of 10
        const attendanceRaw = parseFloat(document.getElementById('attendance').value); // out of 100
        const feedbackRaw = parseFloat(document.getElementById('feedback').value); // out of 10

        // 2. Validate inputs
        if (isNaN(tasksRaw) || isNaN(attendanceRaw) || isNaN(feedbackRaw)) {
            alert('Please enter valid numbers for all fields.');
            return;
        }

        // 3. Provide loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        aiOutput.innerHTML = '<span class="placeholder-text">Generating AI insights...</span>';
        scoreDisplay.textContent = '--/100';
        ratingDisplay.textContent = '--';
        ratingDisplay.className = `metric-value rating-badge`;

        // 4. API Call to Backend
        try {
            console.log(`Sending request to backend for ${name}`);

            const response = await fetch("http://localhost:5000/api/evaluate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    tasks: tasksRaw,
                    attendance: attendanceRaw,
                    feedback: feedbackRaw
                })
            });

            const data = await response.json();

            if (!response.ok) {
                const errMsg = data.error || `Server status: ${response.status}`;
                throw new Error(errMsg);
            }

            console.log("Evaluation received successfully:", data);

            // Update UI with Score and Rating
            scoreDisplay.textContent = `${data.score}/100`;
            ratingDisplay.textContent = data.rating;
            ratingDisplay.className = `metric-value rating-badge rating-${data.rating}`;

            // Display AI response properly using exact requested replace
            if (data.insights) {
                aiOutput.innerHTML = data.insights.replace(/\n/g, "<br>");
            } else {
                aiOutput.innerHTML = "No feedback was returned from the server.";
            }

        } catch (error) {
            console.error("Error fetching AI feedback:", error);
            let userErrorMsg = error.message;
            if (userErrorMsg.includes('Failed to fetch') || userErrorMsg.toLowerCase().includes('network error')) {
                userErrorMsg = "Could not connect to backend. Please ensure the server is running on port 5000.";
            }
            aiOutput.innerHTML = `<span style="color:#f87171;">Connection error: ${userErrorMsg}</span>`;
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    });
});
