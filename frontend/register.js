
const API_BASE = "http://127.0.0.1:8000/api";

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

let registrationData = null;

const eventTitle = document.getElementById("event-title");
const eventDescription = document.getElementById("event-description");
const formTitle = document.getElementById("form-title");
const formDescription = document.getElementById("form-description");
const dynamicFields = document.getElementById("dynamic-fields");
const ticketSelect = document.getElementById("ticket");
const registrationForm = document.getElementById("registration-form");
const message = document.getElementById("message");
const registerBtn = document.getElementById("register-btn");

// Load registration details
async function loadRegistrationDetails() {
    if (!eventId) {
        eventTitle.textContent = "Event ID missing";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE}/registrations/public/events/${eventId}/registration/`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load registration details.");
        }

        registrationData = data;

        eventTitle.textContent = data.event.title;
        eventDescription.textContent = data.event.description;

        formTitle.textContent = data.form.title;
        formDescription.textContent = data.form.description;

        renderDynamicFields(data.form.fields);
        renderTickets(data.tickets);

    } catch (error) {
        eventTitle.textContent = "Unable to load event";
        showMessage(error.message, "error");
    }
}

// Create a form field safely
function createFormField(field) {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.textContent = field.label;
    label.htmlFor = `field-${field.id}`;

    if (field.required) {
        label.textContent += " *";
    }

    group.appendChild(label);

    let control;

    if (field.field_type === "long_text") {
        control = document.createElement("textarea");
    } else if (field.field_type === "dropdown") {
        control = document.createElement("select");

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select an option";
        control.appendChild(placeholder);

        (field.options || []).forEach(option => {
            const optionElement = document.createElement("option");
            optionElement.value = option;
            optionElement.textContent = option;
            control.appendChild(optionElement);
        });
    } else if (field.field_type === "radio" || field.field_type === "checkbox") {
        const wrapper = document.createElement("div");

        (field.options || []).forEach((option, index) => {
            const optionLabel = document.createElement("label");
            optionLabel.className = "choice-option";

            const input = document.createElement("input");
            input.type = field.field_type;
            input.name = `field-${field.id}`;
            input.value = option;

            if (field.required && field.field_type === "radio" && index === 0) {
                input.required = true;
            }

            optionLabel.appendChild(input);
            optionLabel.appendChild(document.createTextNode(option));
            wrapper.appendChild(optionLabel);
        });

        group.appendChild(wrapper);
        return group;
    } else {
        control = document.createElement("input");

        const inputTypes = {
            short_text: "text",
            email: "email",
            phone: "tel",
            number: "number",
            date: "date"
        };

        control.type = inputTypes[field.field_type] || "text";
    }

    control.id = `field-${field.id}`;
    control.name = `field-${field.id}`;
    control.required = field.required;

    group.appendChild(control);

    return group;
}

// Display dynamic form fields
function renderDynamicFields(fields) {
    dynamicFields.innerHTML = "";

    fields.forEach(field => {
        dynamicFields.appendChild(createFormField(field));
    });
}

// Display available tickets
function renderTickets(tickets) {
    ticketSelect.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a ticket";
    ticketSelect.appendChild(placeholder);

    tickets.forEach(ticket => {
        const option = document.createElement("option");
        option.value = ticket.id;
        option.textContent = `${ticket.name} - ₹${ticket.price}`;
        ticketSelect.appendChild(option);
    });

    if (tickets.length === 0) {
        ticketSelect.innerHTML = '<option value="">No tickets available</option>';
    }
}

// Collect responses from dynamic fields
function collectResponses() {
    const responses = {};

    registrationData.form.fields.forEach(field => {
        const fieldName = `field-${field.id}`;

        if (field.field_type === "radio") {
            const selected = document.querySelector(
                `input[name="${fieldName}"]:checked`
            );

            responses[field.label] = selected ? selected.value : "";
        } else if (field.field_type === "checkbox") {
            const selected = document.querySelectorAll(
                `input[name="${fieldName}"]:checked`
            );

            responses[field.label] = Array.from(selected).map(
                input => input.value
            );
        } else {
            const control = document.getElementById(fieldName);
            responses[field.label] = control.value;
        }
    });

    return responses;
}

// Display messages
function showMessage(text, type) {
    message.textContent = text;
    message.className = type === "success"
        ? "success-message"
        : "error-message";
}

// Submit registration
registrationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!registrationData) {
        showMessage("Registration details are not loaded.", "error");
        return;
    }

    const responses = collectResponses();

    const nameField = registrationData.form.fields.find(field =>
        /participant.*name|full.*name|^name$/i.test(field.label)
    );

    const emailField = registrationData.form.fields.find(field =>
        field.field_type === "email"
    );

    const participantName = nameField
        ? responses[nameField.label]
        : "";

    const participantEmail = emailField
        ? responses[emailField.label]
        : "";

    if (!participantName || !participantEmail) {
        showMessage(
            "The registration form must contain a participant name field and an email field.",
            "error"
        );
        return;
    }

    const payload = {
        participant_name: participantName,
        participant_email: participantEmail,
        ticket: ticketSelect.value,
        responses: responses
    };

    registerBtn.disabled = true;
    registerBtn.textContent = "Submitting...";

    try {
        const response = await fetch(
            `${API_BASE}/registrations/public/forms/${registrationData.form.id}/register/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            const errorText = typeof data === "object"
                ? Object.entries(data)
                    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
                    .join(" | ")
                : "Registration failed.";

            throw new Error(errorText);
        }

        showMessage(
            `Registration successful! Your registration ID is ${data.registration_id}`,
            "success"
        );

        registrationForm.reset();

    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        registerBtn.disabled = false;
        registerBtn.textContent = "Register Now";
    }
});

// Start loading
loadRegistrationDetails();
