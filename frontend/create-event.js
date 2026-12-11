const API_BASE = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("authToken");

const form = document.getElementById("eventForm");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

// Check whether this is a new event or an existing event
const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

// Check authentication
if (!token) {
    location.href = "index.html";
}

// Convert server date into datetime-local format
function formatDate(dateString) {
    const date = new Date(dateString);

    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
        .toISOString()
        .slice(0, 16);
}

// Display messages
function showMessage(text, color = "red") {
    message.textContent = text;
    message.style.color = color;
}

// Load existing event when editing
async function loadEvent() {
    try {
        const response = await fetch(
            `${API_BASE}/events/${eventId}/`,
            {
                headers: {
                    Authorization: `Token ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Could not load event details.");
        }

        const event = await response.json();

        document.getElementById("title").value = event.title;
        document.getElementById("description").value = event.description;
        document.getElementById("event_type").value = event.event_type;
        document.getElementById("location").value = event.location || "";

        document.getElementById("start_date").value =
            formatDate(event.start_date);

        document.getElementById("end_date").value =
            formatDate(event.end_date);

        document.getElementById("organizer_name").value =
            event.organizer_name;

        document.getElementById("contact_email").value =
            event.contact_email;

        document.getElementById("formTitle").textContent = "Edit Event";
        document.querySelector(".subtitle").textContent =
            "Update your event details.";

        submitBtn.textContent = "Update Event";

    } catch (error) {
        showMessage(error.message);
    }
}

// Handle form submission
form.addEventListener("submit", async function (e) {

    e.preventDefault();

    const startDate = document.getElementById("start_date").value;
    const endDate = document.getElementById("end_date").value;

    if (new Date(endDate) <= new Date(startDate)) {
        showMessage("End date must be after start date.");
        return;
    }

    const eventData = {
        title: document.getElementById("title").value.trim(),

        description: document.getElementById("description").value.trim(),

        event_type: document.getElementById("event_type").value,

        location: document.getElementById("location").value.trim(),

        start_date: new Date(startDate).toISOString(),

        end_date: new Date(endDate).toISOString(),

        organizer_name: document.getElementById("organizer_name").value.trim(),

        contact_email: document.getElementById("contact_email").value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Saving...";

    try {

        const url = eventId
            ? `${API_BASE}/events/${eventId}/`
            : `${API_BASE}/events/`;

        const method = eventId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,

            headers: {
                "Content-Type": "application/json",
                Authorization: `Token ${token}`
            },

            body: JSON.stringify(eventData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result === "object"
                    ? Object.entries(result)
                        .map(([key, value]) =>
                            `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                        )
                        .join("\n")
                    : "Unable to save event."
            );
        }

        showMessage(
            eventId
                ? "Event updated successfully!"
                : "Event created successfully!",
            "green"
        );

        setTimeout(() => {
            location.href = "events.html";
        }, 1000);

    } catch (error) {

        showMessage(error.message);

    } finally {

        submitBtn.disabled = false;
        submitBtn.textContent = eventId
            ? "Update Event"
            : "Create Event";

    }

});

// Initialize page
if (eventId) {
    loadEvent();
}