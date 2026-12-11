
const API_BASE = "http://127.0.0.1:8000/api";

async function loadEvents() {
    const token = localStorage.getItem("authToken");
    const container = document.getElementById("eventContainer");

    if (!token) {
        location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/events/`, {
            headers: {
                Authorization: `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Could not load events.");
        }

        const events = await response.json();

        if (!Array.isArray(events)) {
            throw new Error("Unexpected event response format.");
        }

        if (events.length === 0) {
            container.innerHTML = `
                <div class="empty">
                    <h2>No events yet</h2>
                    <p>Create your first event to get started.</p>
                    <button class="create-btn"
                        onclick="location.href='create-event.html'">
                        Create Event
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="event-grid">
                ${events.map(event => `
                    <div class="event-card">
                        <div class="event-banner">✦</div>

                        <div class="event-body">
                            <h3>${escapeHTML(event.title)}</h3>

                            <p>📅 ${new Date(event.start_date).toLocaleString()}</p>

                            <p>📍 ${escapeHTML(event.location || event.event_type)}</p>

                            <div class="event-actions">

                                <button class="action-btn"
                                    onclick="viewEvent(${event.id})">
                                    View
                                </button>

                                <button class="action-btn"
                                    onclick="editEvent(${event.id})">
                                    Edit
                                </button>

                                <button class="action-btn"
                                    onclick="deleteEvent(${event.id})">
                                    Delete
                                </button>

                            </div>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;

    } catch (error) {
        container.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Open public event details
function viewEvent(id) {
    window.open(`event-details.html?id=${id}`, "_blank");
}

// Edit event
function editEvent(id) {
    location.href = `create-event.html?id=${id}`;
}

// Delete event
async function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event?")) return;

    const token = localStorage.getItem("authToken");

    try {
        const response = await fetch(`${API_BASE}/events/${id}/`, {
            method: "DELETE",
            headers: {
                Authorization: `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Could not delete event.");
        }

        alert("Event deleted successfully.");

        loadEvents();

    } catch (error) {
        alert(error.message);
    }
}

loadEvents();
