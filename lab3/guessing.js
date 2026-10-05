const boxes = document.querySelectorAll('.box'); //select all the boxes in order.
const button = document.querySelector('button'); //find the start button
const msg = document.getElementById('msg');

let winningIndex = -1;
let tries = 0;
let playing = false;

function startGame() {
    boxes.forEach(function (box) {
        box.textContent = ''; //empties each box. This removes old "Not here" text and any picture from a previous round
    });

    winningIndex = Math.floor(Math.random() * 3);
    tries = 0;
    playing = true;
    msg.textContent = 'Click on the boxes to find the hpicture.';
    button.textContent = 'Restart';
}

function guess(index) {
    if (!playing) return;
    if (boxes[index].textContent !== '' || boxes[index].firstChild) return;

    tries++;

    if (index === winningIndex) {
        const img = document.createElement('img');
        img.src = 'image.jpg';
        img.alt = 'The hidden picture';
        boxes[index].appendChild(img);
        msg.textContent = 'You found it in ' + tries + ' tries!';
        playing = false;
    } else {
        boxes[index].textContent = 'Not here';
    }
}