const heading = document.createElement('h1');
heading.textContent = 'In Brief';
document.body.appendChild(heading);

const para = document.createElement('p');
para.textContent = 'This is a very short page. It includes some text, an image and a list.';
document.body.appendChild(para);

const img = document.createElement('img');
img.src = 'RWATlogo.png';
img.alt = 'Logo';
document.body.appendChild(img);

const heading2 = document.createElement('h2');
heading2.textContent = 'TODO';
document.body.appendChild(heading2);

const list = document.createElement('ul');

const item1 = document.createElement('li');
item1.textContent = 'finish lab';
list.appendChild(item1);    

const item2 = document.createElement('li');
item2.textContent = 'practice';
list.appendChild(item2);    

const item3 = document.createElement('li');
item3.textContent = 'practice some more';
list.appendChild(item3);
document.body.appendChild(list);
