
const API_BASE = "http://127.0.0.1:8000/api";

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

async function loadPublicEvent() {
    try {
        if (!eventId || !/^\d+$/.test(eventId)) {
            throw new Error("Invalid event ID.");
        }

        // Fetch public event details
        const eventResponse = await fetch(
            `${API_BASE}/events/public/events/${eventId}/`
        );

        if (!eventResponse.ok) {
            throw new Error("Event not found.");
        }

        const event = await eventResponse.json();

        // Fetch landing page details
        const pageResponse = await fetch(
            `${API_BASE}/events/landing-pages/event/${eventId}/`
        );

        if (!pageResponse.ok) {
            throw new Error("Landing page not found.");
        }

        const page = await pageResponse.json();

        document.title = page.heading || event.title;

        document.getElementById("event-heading").textContent =
            page.heading || event.title;

        document.getElementById("event-subheading").textContent =
            page.subheading || event.description;

        const sections = [
            ["about", "about-section"],
            ["schedule", "schedule-section"],
            ["speakers", "speakers-section"],
            ["sponsors", "sponsors-section"],
            ["venue_details", "venue-section"],
            ["faqs", "faqs-section"],
            ["contact_details", "contact-section"]
        ];

        sections.forEach(([field, sectionId]) => {
            const section = document.getElementById(sectionId);
            const content = document.getElementById(field);

            content.textContent = page[field] || "";
            section.style.display = page[field] ? "block" : "none";
        });

        document.body.style.backgroundColor =
            page.background_color || "#f5f7fa";

        document.body.style.color =
            page.text_color || "#222";

        document.body.style.fontFamily =
            page.font_family || "Arial";

        // Link to the existing participant registration page
        document.getElementById("register-btn").href =
            `register.html?id=${event.id}`;

    } catch (error) {
        document.getElementById("event-heading").textContent =
            "Unable to load event";

        document.getElementById("event-subheading").textContent =
            error.message;

        document.getElementById("register-btn").style.display = "none";
    }
}

loadPublicEvent();
