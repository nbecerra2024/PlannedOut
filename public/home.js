let eventChart; //chart object

function searchEvents() { //main function for the discovery/home page for the users event search and sending them to backend endpoint  
    const category =document.querySelector('input[name="category"]:checked').value; //radio buttons for the category choices, checks and uses the selected button - had to look it up on w3schools
    const zip =document.getElementById('zip').value; //gotten from the text box
    const radius= document.getElementById('radius').value; //dropdown
    const from =document.getElementById('from').value; //start date 
    const to= document.getElementById('to').value;//edn date
    console.log(zip, radius, from, to, category);//checking output 

    // set up the full url with the values needed for the fetch request
    const searchUrl = `/events?zip=${zip}&radius=${radius}&category=${category}&from=${from}&to=${to}`; //basically same as fullurl on index.js   
    console.log(searchUrl);
    fetch(searchUrl) //fetch request
    .then((response) => response.json())
        .then((responseJson) => {
            console.log(responseJson);
            displayEvents(responseJson.events)//pass the event info/data into the event card function for the generated cards
            createEventChart(responseJson.events); //organizes the same info into the homepage chart
        });

}

function displayEvents(events) { //function to display the event array results on changing/generated event cards for the results section
    const eventResults = document.getElementById('eventResults');// acceses the container for the event cards to be displayed/inserted
    const searchStatus = document.getElementById('searchStatus'); // acceses the paragraph that displays that will display the event updates
    eventResults.innerHTML = ''; //remove previouys results
    
    //added to make sure whether the events array was returned
    if (!events) {
        searchStatus.innerHTML= 'Was not able to retrieve any events, please try again!';
        return;
    } else if (events.length== 0){ //checks if there wasnt any matchin results, and tells user to change the filters if not
        searchStatus.innerHTML= 'No events matched your filters, try changing your filters!';
        return;
    }
    searchStatus.innerHTML = `We found ${events.length} events for you to explore!!`; // Update the search status with the number of events returned and being displayed, limited to 20 by our backend just in case

    //goes through every event in the events array to make the new html elements to display each event info 
    events.forEach((event) => {
        const eventCard = document.createElement('div'); //makes a new div to display the info
        eventCard.className = 'eventCard'; // searched it up but - assigns the same css class to each card for consistent styling for all of them
        const eventTitle = document.createElement('h3');// makes a header for the event's title once it gets retrieved
        eventTitle.innerHTML = event.title;  //fills the header with the event title text/info
        
        //creates the paragraph elements to dispalys the event category and then fills them with their respective info
        const eventCategory = document.createElement('p'); 
        eventCategory.innerHTML = event.category.label; //uses the label to add to the category paragrapj
       
        //dates section
        const eventDate = document.createElement('p');
         //used template for date format below
        eventDate.innerHTML = `Date: ${dayjs(event.start.date).format('dddd, MMMM D, YYYY')}`; //using the dayjs library for the date formatting

        // makes the paragraph element to display the event starting time 
        const eventTime = document.createElement('p');
        // Checks if  API provided the starting time
        if (event.start.time) {
            eventTime.innerHTML = `Start time: ${event.start.time}`;
        } else {
            eventTime.innerHTML = 'time not provided';
        }

        //location section
        const eventVenue = document.createElement('p');
        const eventDistance = document.createElement('p'); //creates a paragraph to show the distance between the zip code and event location
        if (event.venue && event.venue.name) {//checks for venue matches and info, , decided to jsut check for both at the same time insetad of doing separate if statements
            eventVenue.innerHTML = `Venue location: ${event.venue.name}`;
        } else {
            eventVenue.innerHTML = 'location was not provided';
        }
        eventDistance.innerHTML = `distance: ${event.distanceMiles} miles`; //distanceMiles is already given/claculated by the suumer api
       
        //admission section
        const eventAdmission = document.createElement('p');
        if (event.admission && event.admission.label) { //checks if admission info and the label were provided/returned 
            eventAdmission.innerHTML = `admission: ${event.admission.label}`;
        } else {
            eventAdmission.innerHTML = 'Admission information not provided';
        }
        
        //event link section
        const eventLink = document.createElement('a'); //makes the element for the event website link
        let eventUrl = ''; //saves the event wrbsite url
        if (event.links) { //checks if the link is available
            if (event.links.source) {
                eventUrl= event.links.source;
            } else if (event.links.suumer) {
                eventUrl= event.links.suumer;
            }
        }
        eventLink.href = eventUrl; // assigns the retrieved URL to the placheholder vars
        eventLink.innerHTML = 'Learn More!'; // makes it clickable text
        eventLink.target = '_blank'; //opens the website in a new tab
    
        //bookmark section

        // Creates the buttons for each event for the user to click and save/bookmark the event
        const bookmarkButton = document.createElement('button');
        bookmarkButton.innerHTML= 'Bookmark Event';
        //assigns a shared CSS class for styling all bookmark buttons- new function used from online just for effiency!
         bookmarkButton.className= 'bookmarkButton';
        
         // prevents the button from submitting the search form
        bookmarkButton.type ='button';
        // calls the save bookmark function below this current function using the user selected event information
        bookmarkButton.onclick= function () {
            saveBookmark(event, eventUrl);
        };

        //finally it'll insert the elements into their own event card 
        eventCard.appendChild(eventTitle);
        eventCard.appendChild(eventCategory);
        eventCard.appendChild(eventAdmission);
        eventCard.appendChild(eventDate);
        eventCard.appendChild(eventTime);
        eventCard.appendChild(eventVenue);
        eventCard.appendChild(eventDistance);
        eventCard.appendChild(eventLink);
        eventCard.appendChild(bookmarkButton);
        eventResults.appendChild(eventCard); //specifically adds the event card into the event results div element made earlier

    });
}


function saveBookmark(event, eventUrl) { //saves the current selected event to the database through POST reuqest
    // Stores the venue name if it was provided by the API
    let venueName = 'Location: N/A'; // default name just in case api doesnt return one
    if (event.venue && event.venue.name) { //check if provided and set the venue name based on the returned one, aka obverride the default name
        venueName = event.venue.name; 
    }

    // sends required event information to our backend, same as usual
    fetch('/bookmarks', {
        method: 'POST',
        headers: {
            'Content-type': 'application/json',
            'x-browser-id': getBrowserId(), //browser id
        },
        body: JSON.stringify({
            eventId: event.id,
            eventName: event.title,
            eventDate: event.start.date,
            venueName: venueName,
            eventUrl: eventUrl,
        }),
    })
        .then((response) => {
            //checking whether backend successfully saved the event
            if (!response.ok) {
                throw new Error('unable to save event');
            }
            return response.json();
        })
        .then((responseJson) => {
            console.log(responseJson);//
            alert('This event was bookmarked for later!');
        })
        .catch((error) => {
            console.log(error);
            alert('Try again later!');
        });
}

// breaks down visually in a chart how many of the returned events fall in each category
// added for the library requirement for chart.js
function createEventChart(events) {
   // Removes the previous chart before generating a new one
    if (eventChart) {
        eventChart.destroy();
    }
    const categoryCounts = {}; // stores each category and the count of events in the category
    
    // loops through each returned event and increases the respective category count 
    events.forEach((event) => {
        const category = event.category.label; 
        // Increases the count if the category already exists
        if (categoryCounts[category]) {
            categoryCounts[category] += 1;
        } else {
            categoryCounts[category] = 1;
        }
    });

    //separtes into counts and names in arrays
    const labels = Object.keys(categoryCounts); //category
    const counts = Object.values(categoryCounts); //counts
    console.log(labels); //testing
    console.log(counts); //test


// gets the canvas element created in home page 
const chartCanvas = document.getElementById('eventChart');
// creates the chart using the category names and counts
//had to use w3schools examples
eventChart = new Chart(chartCanvas, {
    type: 'doughnut',
    data: {
        labels: labels,
        datasets: [{
            label: 'Number of Events',
            data: counts,
        }]
    },
    options: {
        responsive: true,
        plugins: {
            title: {
                display: true,
                text: 'Category of Events Breakdown'
            }
        }
    }
});

}