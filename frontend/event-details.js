
const API_BASE = "http://127.0.0.1:8000/api";

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const container = document.getElementById("eventContainer");

async function loadEventDetails() {

    if (!eventId || !/^\d+$/.test(eventId)) {
        container.innerHTML = `
            <div class="error">
                Invalid event ID.
            </div>
        `;
        return;
    }

    try {

        const response = await fetch(
            `${API_BASE}/events/public/events/${eventId}/`
        );

        if (!response.ok) {
            throw new Error("Event not found.");
        }

        const event = await response.json();


        const publishBtn = document.getElementById("publish-btn");

        if (publishBtn && localStorage.getItem("authToken")) {
            publishBtn.style.display = "inline-block";

            publishBtn.textContent = event.is_published
                ? "Unpublish Event"
                : "Publish Event";

            publishBtn.addEventListener("click", async () => {
                try {
                    publishBtn.disabled = true;

                    const response = await fetch(
                        `${API_BASE}/events/${event.id}/`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Token ${localStorage.getItem("authToken")}`
                            },
                            body: JSON.stringify({
                                is_published: !event.is_published
                            })
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Unable to update publishing status.");
                    }

                    const updatedEvent = await response.json();

                    event.is_published = updatedEvent.is_published;

                    publishBtn.textContent = event.is_published
                        ? "Unpublish Event"
                        : "Publish Event";

                    alert(event.is_published
                        ? "Event published successfully!"
                        : "Event unpublished successfully!");

                } catch (error) {
                    alert(error.message);
                } finally {
                    publishBtn.disabled = false;
                }
            });
        } else if (publishBtn) {
            publishBtn.style.display = "none";
        }


        document.title = `${event.title} | EventFlow`;

        // Check whether the user is logged in
        const token = localStorage.getItem("authToken");

        container.innerHTML = `
            <div class="event-card">

                <div class="banner">
                    <h1>${escapeHTML(event.title)}</h1>
                    <p>Discover. Participate. Experience.</p>
                </div>

                <div class="content">

                    <div class="section">
                        <h2>About This Event</h2>
                        <p>${escapeHTML(event.description)}</p>
                    </div>

                    <div class="section">
                        <h2>Event Information</h2>

                        <div class="details-grid">

                            <div class="detail-item">
                                <strong>Start Date</strong>
                                <span>
                                    ${formatDate(event.start_date)}
                                </span>
                            </div>

                            <div class="detail-item">
                                <strong>End Date</strong>
                                <span>
                                    ${formatDate(event.end_date)}
                                </span>
                            </div>

                            <div class="detail-item">
                                <strong>Event Type</strong>
                                <span>
                                    ${escapeHTML(event.event_type)}
                                </span>
                            </div>

                            <div class="detail-item">
                                <strong>Location</strong>
                                <span>
                                    ${escapeHTML(event.location || "Not specified")}
                                </span>
                            </div>

                        </div>
                    </div>

                    <div class="section">
                        <h2>Organizer Information</h2>

                        <p>
                            Organizer:
                            ${escapeHTML(event.organizer_name)}
                        </p>

                        <p>
                            Contact:
                            ${escapeHTML(event.contact_email)}
                        </p>
                    </div>

                    <div class="event-actions">

                        <button class="register-btn"
                            onclick="registerForEvent(${event.id})">
                            Register for Event
                        </button>

                       ${token ? `
    <a href="tickets.html?id=${event.id}"
       class="manage-tickets-btn">
        Manage Tickets
    </a>

    <a href="registrations.html?id=${event.id}"
       class="manage-tickets-btn">
        View Registrations
    </a>
` : ""}

                    </div>

                </div>

            </div>
        `;

    } catch (error) {

        container.innerHTML = `
            <div class="error">
                ${escapeHTML(error.message)}
            </div>
        `;

    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString();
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

function registerForEvent(id) {
    location.href = `register.html?id=${id}`;
}

loadEventDetails();
