
const API_BASE = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("authToken");

const params = new URLSearchParams(window.location.search);
const eventId = Number(params.get("id"));

const eventTitle = document.getElementById("event-title");
const ticketForm = document.getElementById("ticket-form");
const ticketList = document.getElementById("ticket-list");
const message = document.getElementById("message");

const nameInput = document.getElementById("ticket-name");
const descriptionInput = document.getElementById("ticket-description");
const priceInput = document.getElementById("ticket-price");
const capacityInput = document.getElementById("ticket-capacity");
const startInput = document.getElementById("registration-start");
const endInput = document.getElementById("registration-end");

const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit");

let editingTicketId = null;

const headers = {
    "Content-Type": "application/json",
    "Authorization": `Token ${token}`
};

// Load event title
async function loadEvent() {
    try {
        const response = await fetch(
            `${API_BASE}/events/public/events/${eventId}/`
        );

        if (!response.ok) {
            throw new Error("Could not load event.");
        }

        const data = await response.json();
        eventTitle.textContent = `${data.title} - Manage Tickets`;

    } catch (error) {
        eventTitle.textContent = "Manage Tickets";
        console.error(error);
    }
}

// Load tickets
async function loadTickets() {
    if (!token) {
        ticketList.textContent = "Please log in to manage tickets.";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE}/events/tickets/`,
            { headers }
        );

        if (!response.ok) {
            throw new Error("Could not load tickets. Please log in again.");
        }

        const tickets = await response.json();

        const eventTickets = tickets.filter(
            ticket => Number(ticket.event) === eventId
        );

        displayTickets(eventTickets);

    } catch (error) {
        ticketList.textContent = error.message;
    }
}

// Display tickets
function displayTickets(tickets) {
    ticketList.innerHTML = "";

    if (tickets.length === 0) {
        ticketList.textContent = "No tickets created for this event yet.";
        return;
    }

    tickets.forEach(ticket => {
        const card = document.createElement("div");
        card.className = "ticket-card";

        const title = document.createElement("h3");
        title.textContent = ticket.name;

        const description = document.createElement("p");
        description.textContent = ticket.description || "No description";

        const price = document.createElement("p");
        price.textContent = `Price: ₹${ticket.price}`;

        const capacity = document.createElement("p");
        capacity.textContent = `Capacity: ${ticket.capacity}`;

        const start = document.createElement("p");
        start.textContent =
            `Registration starts: ${new Date(ticket.registration_start).toLocaleString()}`;

        const end = document.createElement("p");
        end.textContent =
            `Registration ends: ${new Date(ticket.registration_end).toLocaleString()}`;

        const actions = document.createElement("div");
        actions.className = "ticket-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => editTicket(ticket));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteTicket(ticket.id));

        actions.append(editBtn, deleteBtn);
        card.append(title, description, price, capacity, start, end, actions);

        ticketList.appendChild(card);
    });
}

// Convert ISO date to datetime-local format
function toLocalDateTime(value) {
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
}

// Edit ticket
function editTicket(ticket) {
    editingTicketId = ticket.id;

    nameInput.value = ticket.name;
    descriptionInput.value = ticket.description || "";
    priceInput.value = ticket.price;
    capacityInput.value = ticket.capacity;
    startInput.value = toLocalDateTime(ticket.registration_start);
    endInput.value = toLocalDateTime(ticket.registration_end);

    submitBtn.textContent = "Update Ticket";
    cancelEditBtn.hidden = false;

    message.textContent = "Editing ticket...";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Reset form
function resetForm() {
    ticketForm.reset();
    editingTicketId = null;

    submitBtn.textContent = "Create Ticket";
    cancelEditBtn.hidden = true;
    message.textContent = "";
}

cancelEditBtn.addEventListener("click", resetForm);

// Create or update ticket
ticketForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!token) {
        message.textContent = "Please log in first.";
        return;
    }

    const startDate = new Date(startInput.value);
    const endDate = new Date(endInput.value);

    const price = Number(priceInput.value);
    const capacity = Number(capacityInput.value);

    if (!nameInput.value.trim()) {
        message.textContent = "Please enter a ticket name.";
        return;
    }

    if (price < 0 || !Number.isFinite(price)) {
        message.textContent = "Price cannot be negative.";
        return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
        message.textContent = "Capacity must be at least 1.";
        return;
    }

    if (endDate <= startDate) {
        message.textContent = "Registration end must be after the start.";
        return;
    }

    const ticketData = {
        event: eventId,
        name: nameInput.value.trim(),
        description: descriptionInput.value.trim(),
        price: price,
        capacity: capacity,
        registration_start: startDate.toISOString(),
        registration_end: endDate.toISOString()
    };

    const url = editingTicketId
        ? `${API_BASE}/events/tickets/${editingTicketId}/`
        : `${API_BASE}/events/tickets/`;

    const method = editingTicketId ? "PATCH" : "POST";

    try {
        submitBtn.disabled = true;
        message.textContent = "Saving ticket...";

        const response = await fetch(url, {
            method,
            headers,
            body: JSON.stringify(ticketData)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                JSON.stringify(result) || "Unable to save ticket."
            );
        }

        message.textContent = editingTicketId
            ? "Ticket updated successfully!"
            : "Ticket created successfully!";

        resetForm();
        await loadTickets();

    } catch (error) {
        message.textContent = error.message;
    } finally {
        submitBtn.disabled = false;
    }
});

// Delete ticket
async function deleteTicket(ticketId) {
    const confirmed = confirm("Are you sure you want to delete this ticket?");

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_BASE}/events/tickets/${ticketId}/`,
            {
                method: "DELETE",
                headers
            }
        );

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));
            throw new Error(
                JSON.stringify(result) || "Unable to delete ticket."
            );
        }

        message.textContent = "Ticket deleted successfully!";
        await loadTickets();

    } catch (error) {
        message.textContent = error.message;
    }
}

// Initial page loading
if (!eventId) {
    eventTitle.textContent = "Invalid event ID";
    ticketList.textContent = "Please open this page from an event.";
} else {
    loadEvent();
    loadTickets();
}
