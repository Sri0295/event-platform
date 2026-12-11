
const API_BASE = "http://127.0.0.1:8000/api";

async function loadDashboard() {
    const token = localStorage.getItem("authToken");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        const [eventsResponse, participantsResponse] = await Promise.all([
            fetch(`${API_BASE}/events/`, {
                headers: { Authorization: `Token ${token}` }
            }),
            fetch(`${API_BASE}/registrations/participants/`, {
                headers: { Authorization: `Token ${token}` }
            })
        ]);

        if (!eventsResponse.ok || !participantsResponse.ok) {
            throw new Error("Unable to load dashboard data.");
        }

        const events = await eventsResponse.json();
        const participants = await participantsResponse.json();

        document.getElementById("eventCount").textContent = events.length;
        document.getElementById("participantCount").textContent =
            participants.length;

    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

async function logout() {
    const token = localStorage.getItem("authToken");

    try {
        await fetch(`${API_BASE}/organizations/logout/`, {
            method: "POST",
            headers: { Authorization: `Token ${token}` }
        });
    } catch (error) {
        console.error("Logout error:", error);
    }

    localStorage.removeItem("authToken");
    window.location.href = "index.html";
}

loadDashboard();
