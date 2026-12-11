
const API_BASE = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("authToken");

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const eventTitle = document.getElementById("event-title");
const totalRegistrations = document.getElementById("total-registrations");
const registrationList = document.getElementById("registration-list");
const message = document.getElementById("message");

const headers = {
    "Authorization": `Token ${token}`
};

async function loadRegistrations() {

    if (!token) {
        message.textContent = "Please log in to view registrations.";
        return;
    }

    if (!eventId || !/^\d+$/.test(eventId)) {
        message.textContent = "Invalid event ID.";
        return;
    }

    try {

        message.textContent = "Loading registrations...";

        // Load event details
        const eventResponse = await fetch(
            `${API_BASE}/events/public/events/${eventId}/`
        );

        if (!eventResponse.ok) {
            throw new Error("Unable to load event details.");
        }

        const event = await eventResponse.json();

        eventTitle.textContent = `${event.title} - Registrations`;

        // Load participants
        const response = await fetch(
            `${API_BASE}/registrations/events/${eventId}/participants/`,
            { headers }
        );

        if (!response.ok) {
            throw new Error("Unable to load registrations. Check your login.");
        }

        const participants = await response.json();

        displayRegistrations(participants);

    } catch (error) {

        message.textContent = error.message;

    }
}

function displayRegistrations(participants) {

    registrationList.innerHTML = "";

    totalRegistrations.textContent = participants.length;

    if (participants.length === 0) {
        message.textContent = "No participants have registered yet.";
        return;
    }

    message.textContent = "";

    participants.forEach((participant, index) => {

        const responses = participant.responses || {};

        const name = participant.participant_name ||
            responses["Participant Full Name"] || "Not provided";

        const email = participant.participant_email ||
            responses["Email Address"] || "Not provided";

        const phone = participant.participant_phone ||
            responses["Phone Number"] || "Not provided";

        const row = document.createElement("tr");

        const values = [
            index + 1,
            name,
            email,
            phone,
            participant.registered_at
                ? new Date(participant.registered_at).toLocaleString()
                : "Not available"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        registrationList.appendChild(row);
    });
}

loadRegistrations();


// Export participants to CSV
const exportBtn = document.getElementById("export-btn");

exportBtn.addEventListener("click", async function () {

    try {

        exportBtn.disabled = true;
        exportBtn.textContent = "Exporting...";

        const response = await fetch(
            `${API_BASE}/registrations/events/${eventId}/participants/export/`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Token ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to export participants.");
        }

        const blob = await response.blob();

        const downloadUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "participants.csv";

        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(downloadUrl);

        message.textContent = "CSV downloaded successfully!";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        exportBtn.disabled = false;
        exportBtn.textContent = "Export Participants CSV";

    }

});
