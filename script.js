function startBooking() {
    document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
}

function bookDoctor(doctorName) {
    document.getElementById("doctor").value = doctorName;
    startBooking();
}

function readAppointments() {
    try {
        const appointments = JSON.parse(localStorage.getItem("appointments") || "[]");
        return Array.isArray(appointments) ? appointments : [];
    } catch {
        return [];
    }
}

function saveAppointments(appointments) {
    try {
        localStorage.setItem("appointments", JSON.stringify(appointments));
        return true;
    } catch {
        alert("Unable to save appointments in this browser.");
        return false;
    }
}

function displayAppointments() {
    const appointmentList = document.getElementById("appointmentList");
    if (!appointmentList) return;

    const appointments = readAppointments();
    appointmentList.replaceChildren();

    if (appointments.length === 0) {
        const message = document.createElement("p");
        message.className = "no-appointment";
        message.textContent = "No appointments booked yet.";
        appointmentList.appendChild(message);
        return;
    }

    appointments.forEach(function (appointment, index) {
        const card = document.createElement("div");
        card.className = "appointment-card";

        const heading = document.createElement("h3");
        heading.textContent = "Appointment " + (index + 1);
        card.appendChild(heading);

        [
            ["Patient", appointment.name],
            ["Doctor", appointment.doctor],
            ["Date", appointment.date],
            ["Time", appointment.time],
            ["Reason", appointment.reason]
        ].forEach(function ([label, value]) {
            const detail = document.createElement("p");
            detail.textContent = label + ": " + (value || "");
            card.appendChild(detail);
        });

        const status = document.createElement("p");
        status.textContent = "Status: Booked";
        card.appendChild(status);

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel Appointment";
        cancelButton.className = "cancel-btn";
        cancelButton.addEventListener("click", function () {
            cancelAppointment(index);
        });
        card.appendChild(cancelButton);

        appointmentList.appendChild(card);
    });
}

function cancelAppointment(index) {
    const appointments = readAppointments();
    if (index < 0 || index >= appointments.length) return;
    if (!confirm("Are you sure you want to cancel this appointment?")) return;

    appointments.splice(index, 1);
    if (saveAppointments(appointments)) {
        displayAppointments();
        alert("Appointment cancelled successfully!");
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("appointmentForm");
    const dateInput = document.getElementById("date");

    const getLocalDate = function () {
        const today = new Date();
        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    };

    dateInput.min = getLocalDate();
    displayAppointments();

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const appointment = {
            name: document.getElementById("patientName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            doctor: document.getElementById("doctor").value,
            date: dateInput.value,
            time: document.getElementById("time").value,
            reason: document.getElementById("reason").value.trim()
        };

        if (appointment.name.length < 3) {
            alert("Please enter a valid name.");
            return;
        }
        if (!/^[0-9]{10}$/.test(appointment.phone)) {
            alert("Enter a valid 10-digit phone number.");
            return;
        }
                if (!appointment.date || appointment.date < getLocalDate()) {
            alert("Please select today or a future date.");
            return;
        }

        if (appointment.date === getLocalDate()) {
            const [clockTime, meridiem] = appointment.time.split(" ");
            let [hour, minute] = clockTime.split(":").map(Number);
            if (meridiem === "PM" && hour !== 12) hour += 12;
            if (meridiem === "AM" && hour === 12) hour = 0;
            const now = new Date();
            if (hour < now.getHours() || (hour === now.getHours() && minute <= now.getMinutes())) {
                alert("Please select a future appointment time.");
                return;
            }
        }

        if (!appointment.reason) {
            alert("Please enter appointment reason.");
            return;
        }

        const appointments = readAppointments();
        const duplicate = appointments.some(function (existing) {
            return existing.doctor === appointment.doctor &&
                existing.date === appointment.date &&
                existing.time === appointment.time;
        });

        if (duplicate) {
            alert("This doctor already has a booking at this time. Please select another slot.");
            return;
        }

        appointments.push(appointment);
        if (!saveAppointments(appointments)) return;

        form.reset();
        dateInput.min = getLocalDate();
        displayAppointments();
        alert("Appointment booked successfully!");
    });
});


// Check logged-in patient without allowing invalid saved data to break the page.
let loggedInUser = null;

try {
    loggedInUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
} catch {
    localStorage.removeItem("loggedInUser");
}

const welcomeMessage = document.getElementById("welcomeMessage");
if (welcomeMessage) {
    welcomeMessage.textContent = loggedInUser && loggedInUser.name
        ? "Welcome, " + loggedInUser.name
        : "Welcome, Guest";
}

const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
    logoutButton.hidden = !loggedInUser;
}



