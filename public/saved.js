// Retrieves the user's saved events from our backend
// using week 8's PopulateFormLecture.js GET request

console.log('Saved.js is connected!');// added to test see if its working
function getBookmarks() {
    // Sends a GET request with the browser identifier
    // so only bookmarks associated with this browser are retrieved
    fetch('/bookmarks', {
        method: 'GET',
        headers: {
            'x-browser-id': getBrowserId(),
        },
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error('Unable to retrieve bookmarks');
            }
            return response.json();
        })
        .then((responseJson) => {
            console.log(responseJson); // checks the saved records returned
            displayBookmarks(responseJson);//pass the respone through the function to display the actual info
        })
        .catch((error) => {
            console.log(error);
            document.getElementById('savedStatus').innerHTML = 'Unable to retrieve your bookmarked events.';
        });
}

window.onload = function () { //retrieve the bookmarks as soon as the page loads auotmatically 
    getBookmarks();
};




// function shows the saved records as individual cards
function displayBookmarks(bookmarks) {

    const savedResults = document.getElementById('savedResults');
    const savedStatus = document.getElementById('savedStatus');
    savedResults.innerHTML = ''; //clears previously displayed bookmarks

    //checks if the user has any saved events
    if (bookmarks.length == 0) {
        savedStatus.innerHTML = 'You have not bookmarked any events yet!';
        return;
    }
    savedStatus.innerHTML = `You have ${bookmarks.length} bookmarked events!`;

    // loop through each saved database record to generate a card
    bookmarks.forEach((bookmark) => {
        const bookmarkCard = document.createElement('div');
        bookmarkCard.className = 'eventCard'; // reuses homepage card styling

        // creates and fills out each element using the saved info from the database for 
        const eventTitle = document.createElement('h3');
        eventTitle.innerHTML = bookmark.event_name;

        const eventDate = document.createElement('p');
        eventDate.innerHTML = `Date: ${dayjs(bookmark.event_date).format('dddd, MMMM D, YYYY')}`; //using the library for the date formatting for bookmark event
        //used template for date format
        
        const eventVenue = document.createElement('p');
        eventVenue.innerHTML = `Venue location: ${bookmark.venue_name}`;

        //makes the clickable link using the event URL previously saved in Supabase
        const eventLink = document.createElement('a');

        // checks if valid HTTP or HTTPS url 
        //had to add this after testing/debugging it out- searched up online how to look up specific characters in string -used .startsWith()
        if (bookmark.event_url && (bookmark.event_url.startsWith('https://') || bookmark.event_url.startsWith('http://'))) {
            //adds the event url to the evenLink element
            eventLink.href = bookmark.event_url;
            eventLink.innerHTML = 'Learn More!';
            eventLink.target = '_blank'; //makes sure to open new tab
        }

        // Creates a button that will allow users to remove individual bookmarked events
        const removeButton = document.createElement('button');
        removeButton.innerHTML = 'Remove Bookmark';
        removeButton.className = 'removeButton';
        removeButton.type = 'button'; 
        removeButton.onclick = function () {
            removeBookmark(bookmark.id);  //pases the bookmark record id to the remove function 
        };

        // Inserts the elements into their respective card
        bookmarkCard.appendChild(eventTitle);
        bookmarkCard.appendChild(eventDate);
        bookmarkCard.appendChild(eventVenue);
        bookmarkCard.appendChild(eventLink);
        bookmarkCard.appendChild(removeButton);
        //adds the completed card to the results container
        savedResults.appendChild(bookmarkCard);
    });
}

// Removes saved event from database through  DELETE endpoint
function removeBookmark(id) {
    fetch(`/bookmarks/${id}`, { //including the bookmark's database ID in the endpoint URL
        method: 'DELETE',
        headers: {
            'x-browser-id': getBrowserId(),
        },
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error('cannot to remove bookmark, try again!');
            }
            return response.json();
        })
        .then((responseJson) => {
            console.log(responseJson);

            // Checks whether a bookmark was actually deleted
            if (responseJson.length > 0) {
                alert('Bookmark event was removed!');
            } else {
                alert('Bookmark was not found');
            }

            // Retrieves the updated bookmarks after deletion
            getBookmarks();
        })
        .catch((error) => {
            console.log(error);
            alert('Unable to remove bookmark, try again!');
        });
}

