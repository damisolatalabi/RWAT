console.log('script loaded');

function fixStory() {
    const article = document.querySelector('article');  //querySelector('article') finds the element that holds the story.
    const paragraphs = article.querySelectorAll('p');    //querySelectorAll('p') returns a list of all 11 paragraphs.


    const title = document.createElement('h1'); //make a new element on the page that isnt there yet.
    title.textContent = 'Little red Riding Hood';
    document.body.insertBefore(title, article); //puts the h1 in the body just before the article to it appears at the top of the page.

    article.removeChild(paragraphs[3]); //removechild is called to remove the frog paragraph

    article.insertBefore(paragraphs[7], paragraphs[6]); //used insertbefor to swap the mismatched lines.
    //if i insert a node that already exists in the document, its is moved rather than copied.

    const ending = document.createElement('p');
    ending.textContent = 'However, the good hunter was passing by and heard what was happening. He was able to cut open the wolf and save both girl and granny.';
    article.replaceChild(ending, paragraphs[10]);
}

// Run on any keystroke (only once)
document.addEventListener('keydown', fixStory, { once: true });
