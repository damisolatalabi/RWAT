// ---------- Element references ----------
const box     = document.getElementById('box');
const corners = document.querySelectorAll('.corner');

// ---------- Restore last position from localStorage ----------
const savedId = localStorage.getItem('boxCorner');
if (savedId) {
    const savedCorner = document.getElementById(savedId);
    if (savedCorner) {
        savedCorner.appendChild(box);   // move the box into its saved corner
    }
}

// ---------- Drag and Drop ----------
// (Only dragover and drop are required)

corners.forEach(corner => {
    // Allow the drop by calling preventDefault
    corner.addEventListener('dragover', (event) => {
        event.preventDefault();
    });

    // Move the box into this corner and save the new position
    corner.addEventListener('drop', (event) => {
        event.preventDefault();
        corner.appendChild(box);
        localStorage.setItem('boxCorner', corner.id);
    });
});

// ---------- Click anywhere → random background colour ----------
// Build a random colour like "rgb(123, 45, 200)"
function randomColour() {
    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    return `rgb(${r}, ${g}, ${b})`;
}

// Handler set up in JS (not in HTML)
document.body.addEventListener('click', () => {
    document.body.style.background = randomColour();
});