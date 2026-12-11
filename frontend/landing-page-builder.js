
const API_BASE = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("authToken");

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const message = document.getElementById("message");
const saveBtn = document.getElementById("save-btn");
const previewBtn = document.getElementById("preview-btn");

const fields = [
    "heading",
    "subheading",
    "about",
    "schedule",
    "speakers",
    "sponsors",
    "venue_details",
    "faqs",
    "contact_details",
    "background_color",
    "text_color",
    "font_family"
];

let landingPageId = null;

const storageKey = `landingPageId_${eventId}`;

function getFormData() {
    const data = {};

    fields.forEach(field => {
        data[field] = document.getElementById(field).value;
    });

    return data;
}

function fillForm(data) {
    fields.forEach(field => {
        if (data[field] !== undefined && data[field] !== null) {
            document.getElementById(field).value = data[field];
        }
    });
}

// Load event and existing landing page
async function loadBuilder() {

    if (!token) {
        message.textContent = "Please log in first.";
        saveBtn.disabled = true;
        return;
    }

    if (!eventId || !/^\d+$/.test(eventId)) {
        message.textContent = "Invalid event ID.";
        saveBtn.disabled = true;
        return;
    }

    try {
        // Load event details
        const eventResponse = await fetch(
            `${API_BASE}/events/public/events/${eventId}/`
        );

        if (!eventResponse.ok) {
            throw new Error("Unable to load event.");
        }

        const event = await eventResponse.json();

        document.title = `${event.title} - Landing Page Builder`;

        // Load previously saved landing page ID
        landingPageId = localStorage.getItem(storageKey);

        if (landingPageId) {
            const pageResponse = await fetch(
                `${API_BASE}/events/landing-pages/${landingPageId}/`,
                {
                    headers: {
                        "Authorization": `Token ${token}`
                    }
                }
            );

            if (pageResponse.ok) {
                const pageData = await pageResponse.json();
                fillForm(pageData);
                message.textContent = "Landing page loaded.";
                return;
            }

            // Stored ID is invalid or inaccessible
            localStorage.removeItem(storageKey);
            landingPageId = null;
        }

        // Default values for a new landing page
        fillForm({
            heading: event.title,
            subheading: event.description,
            about: event.description,
            background_color: "#ffffff",
            text_color: "#000000",
            font_family: "Arial"
        });

        message.textContent = "Create your landing page and save it.";

    } catch (error) {
        message.textContent = error.message;
    }
}

// Save landing page
async function saveLandingPage() {

    if (!token || !eventId) {
        message.textContent = "Please log in and select a valid event.";
        return;
    }

    const data = getFormData();

    data.event = Number(eventId);

    if (!data.heading.trim()) {
        message.textContent = "Please enter a heading.";
        return;
    }

    try {
        saveBtn.disabled = true;
        message.textContent = "Saving landing page...";

        const url = landingPageId
            ? `${API_BASE}/events/landing-pages/${landingPageId}/`
            : `${API_BASE}/events/landing-pages/`;

        const method = landingPageId ? "PATCH" : "POST";

        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(JSON.stringify(result));
        }

        // Remember the created landing page ID
        landingPageId = result.id;
        localStorage.setItem(storageKey, landingPageId);

        message.textContent = "Landing page saved successfully!";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        saveBtn.disabled = false;
    }
}

// Preview current content
function previewLandingPage() {

    const data = getFormData();

    const previewWindow = window.open("", "_blank");

    if (!previewWindow) {
        message.textContent = "Please allow pop-ups to preview the page.";
        return;
    }

    const sections = [
        ["About the Event", data.about],
        ["Event Schedule", data.schedule],
        ["Speakers / Guests", data.speakers],
        ["Sponsors", data.sponsors],
        ["Venue Details", data.venue_details],
        ["FAQs", data.faqs],
        ["Contact Information", data.contact_details]
    ];

    const escapeHTML = value => String(value || "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]
    );

    const sectionHTML = sections
        .filter(section => section[1].trim())
        .map(section => `
            <section>
                <h2>${escapeHTML(section[0])}</h2>
                <p>${escapeHTML(section[1]).replace(/\n/g, "<br>")}</p>
            </section>
        `).join("");

    previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${escapeHTML(data.heading)}</title>
            <style>
                body {
                    background: ${data.background_color};
                    color: ${data.text_color};
                    font-family: ${JSON.stringify(data.font_family)};
                    max-width: 900px;
                    margin: 40px auto;
                    padding: 20px;
                    line-height: 1.7;
                }

                header {
                    text-align: center;
                    padding: 40px 15px;
                }

                section {
                    padding: 20px;
                    margin: 20px 0;
                    border-radius: 10px;
                    background: rgba(128,128,128,0.08);
                }
            </style>
        </head>
        <body>
            <header>
                <h1>${escapeHTML(data.heading)}</h1>
                <p>${escapeHTML(data.subheading).replace(/\n/g, "<br>")}</p>
            </header>

            ${sectionHTML}
        </body>
        </html>
    `);

    previewWindow.document.close();
}

saveBtn.addEventListener("click", saveLandingPage);
previewBtn.addEventListener("click", previewLandingPage);

loadBuilder();


const API_BASE = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("authToken");

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const fields = [
    "heading",
    "subheading",
    "about",
    "schedule",
    "speakers",
    "sponsors",
    "venue_details",
    "faqs",
    "contact_details",
    "background_color",
    "text_color",
    "font_family"
];

const message = document.getElementById("message");

async function loadLandingPage() {
    if (!token || !eventId) {
        message.textContent = "Please log in or select a valid event.";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE}/events/landing-pages/event/${eventId}/`,
            {
                headers: {
                    "Authorization": `Token ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Could not load landing page.");
        }

        const data = await response.json();

        fields.forEach(field => {
            const element = document.getElementById(field);

            if (element && data[field] !== undefined) {
                element.value = data[field] ?? "";
            }
        });

        message.textContent = "Landing page loaded successfully.";
    } catch (error) {
        message.textContent = error.message;
    }
}

async function saveLandingPage() {
    const data = {};

    fields.forEach(field => {
        const element = document.getElementById(field);

        if (element) {
            data[field] = element.value;
        }
    });

    try {
        const response = await fetch(
            `${API_BASE}/events/landing-pages/event/${eventId}/`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Token ${token}`
                },
                body: JSON.stringify(data)
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(JSON.stringify(errorData));
        }

        message.textContent = "Landing page saved successfully!";
    } catch (error) {
        message.textContent = "Save failed: " + error.message;
    }
}

function previewLandingPage() {
    const getValue = id =>
        document.getElementById(id)?.value || "";

    const escapeHTML = value =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const sections = [
        ["About", "about"],
        ["Schedule", "schedule"],
        ["Speakers", "speakers"],
        ["Sponsors", "sponsors"],
        ["Venue", "venue_details"],
        ["FAQs", "faqs"],
        ["Contact", "contact_details"]
    ];

    const background = getValue("background_color") || "#ffffff";
    const color = getValue("text_color") || "#000000";
    const font = getValue("font_family") || "Arial";

    const preview = window.open("", "_blank");

    if (!preview) {
        message.textContent = "Please allow pop-ups to view the preview.";
        return;
    }

    preview.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${escapeHTML(getValue("heading"))}</title>
            <style>
                body {
                    margin: 0;
                    padding: 40px;
                    background: ${escapeHTML(background)};
                    color: ${escapeHTML(color)};
                    font-family: ${JSON.stringify(font)}, sans-serif;
                    line-height: 1.6;
                }
                main {
                    max-width: 850px;
                    margin: auto;
                }
                section {
                    padding: 20px;
                    margin-top: 20px;
                    background: rgba(128,128,128,0.08);
                    border-radius: 10px;
                }
                h1 { font-size: 38px; }
            </style>
        </head>
        <body>
            <main>
                <h1>${escapeHTML(getValue("heading"))}</h1>
                <p>${escapeHTML(getValue("subheading"))}</p>
                ${sections.map(([title, id]) => {
        const value = getValue(id);
        return value
            ? `<section><h2>${title}</h2><p>${escapeHTML(value).replace(/\n/g, "<br>")}</p></section>`
            : "";
    }).join("")}
            </main>
        </body>
        </html>
    `);

    preview.document.close();
}

document.getElementById("save-btn")
    .addEventListener("click", saveLandingPage);

document.getElementById("preview-btn")
    .addEventListener("click", previewLandingPage);

loadLandingPage();
