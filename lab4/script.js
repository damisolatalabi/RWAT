// Grab the form and dialog elements
const form = document.getElementById("registrationForm");
const dialog = document.getElementById("registrationDialog");

// Listen for submit
form.addEventListener("submit", function (event) {
    // 1. Stop the browser's default navigation
    event.preventDefault();

    // 2. Gather all the data
    const formData = new FormData(form);

    // Single-value fields
    const username = formData.get("username");
    const password = formData.get("password");
    const email = formData.get("email");
    const dob = formData.get("dob") || "(not provided)";
    const volunteering = formData.get("volunteering");
    const avatarFile = formData.get("avatar");

    // Multi-value fields (checkboxes, multi-select)
    const purposes = formData.getAll("purpose");
    const boards = formData.getAll("boards");

    // 3. Format the arrays for display
    const purposeText = purposes.length ? purposes.join(", ") : "(none selected)";
    const boardsText = boards.length ? boards.join(", ") : "(none selected)";

    // 4. Handle the file (FormData stores it as a File object)
    const avatarText = avatarFile && avatarFile.name ? avatarFile.name : "(no file uploaded)";

    // 5. Mask the password for the confirmation display
    const maskedPassword = "•".repeat(password.length);

    // 6. Build the confirmation message
    const message = `
Registration Successful!

Username: ${username}
Password: ${maskedPassword}
Email: ${email}
Date of Birth: ${dob}
Purpose: ${purposeText}
Boards of Interest: ${boardsText}
Volunteering: ${volunteering}
Profile Image: ${avatarText}
    `.trim();

    // 7. Show the confirmation
    alert(message);

    // 8. Close the dialog
    dialog.close();

    // 9. Log the real data for debugging (in a real app you'd send this to a server)
    console.log("Form submitted:", {
        username,
        password: "(hidden)",
        email,
        dob,
        purposes,
        boards,
        volunteering,
        avatar: avatarText,
    });
});