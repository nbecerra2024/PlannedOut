const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client

//added credentials in the .env file to stay private
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/home.html', { root: __dirname }); //switched it over to my homepage file instead
});



//reused a lot of the example code in the file
// REQUIRED API ENDPOINTS

//Supabase Database API requests
// needed requirements: eventID, eventName, venueName, eventDate, and eventUrl

//1. GET endpoint to retrieve a saved record/bookmark from supabase

//goes back to using a an online example of browser API functions on bookmarks.js, helps with having separate bookmarks without needing separate user accounts
//used a new validation function to make sure the browser id is included in the request
function validBrowserId(browserId) {
    return typeof browserId=== 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(browserId); //apparently this just makes sure the passed ID follows a UUID format
}
app.get('/bookmarks', async (req, res) => {
  console.log('Attempting to get user browser specific Bookmarks');
  
  //Retrieves the browser identifier sent through the request header
  const browserId = req.headers['x-browser-id']; //retrieves the browser ID snet through the header

  // Checks the identifier before retrieving the browser id in the frontend request
  if (!validBrowserId(browserId)) {
      res.statusCode = 400;
      res.json({
          message: 'Missing or invalid browser identifier',
      });
      return;
  }
  
 const { data, error } = await supabase
    .from('bookmarks')
    .select('id, event_id, event_name, event_date, venue_name, event_url')
    .eq('browser_id', browserId); //basically means to only retrieve where the browser_id matches the browserID we passed through
  
  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`recieved Data: ${JSON.stringify(data)}`); //testing
    res.json(data);
  }
});

//2. POST endpoint for inserting/saving a record/bookmark into the Supabase database
app.post('/bookmarks', async (req, res) => {
  console.log('Attempting to add Bookmark');
  
  // checks the browser id before saving a bookmark, same checking evaluation as GET
  const browserId = req.headers['x-browser-id'];
  if (!validBrowserId(browserId)) {
      res.statusCode = 400;
      res.json({
          message: 'Missing or invalid browser identifier',
      });
      return;
  }
  console.log(`Request: ${JSON.stringify(req.body)}`); //checking/testing
 
  //required information for inserting a record into the database (slightly different from what I had initially said in the project API)
  const eventId = req.body.eventId;
  const eventName = req.body.eventName;
  const eventDate = req.body.eventDate;
  const venueName = req.body.venueName;
  const eventUrl = req.body.eventUrl;

  // checking for input validation- checking the requirevent info was provided, before they try to insert information 
  if (!eventId || !eventName ||!eventDate ||!eventUrl ) {
      res.statusCode = 400;
      res.json({
          message: 'required event information is missing',
      });
      return;
}
  const { data, error } = await supabase
    .from('bookmarks')
    .insert([  //insert the event info to save it in the database
      {
        event_id: eventId,
        event_name: eventName,
        event_date: eventDate,
        venue_name: venueName,
        event_url: eventUrl,
        browser_id: browserId //new requirement for associating the saved/bookmarked event w/ browser
      },
    ])
    .select('id, event_id, event_name, event_date, venue_name, event_url');
    // returns the savede event info (not showing the browser id for privacy)

  if (error) { //returns the saved record if successful, if not an error shows up 
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`saved Data: ${JSON.stringify(data)}`);//chgecking
    res.json(data);
  }
});

// DELETE endopoint to delete/remove a bookmark in the database
app.delete('/bookmarks/:id', async (req, res) => {
    console.log('Attempting to delete a Bookmark');
    
    //same checking for both GET and POST, checking the browserId
    const browserId = req.headers['x-browser-id'];
    if (!validBrowserId(browserId)) {
        res.statusCode = 400;
        res.json({
            message: 'Missing or invalid browser identifier',
        });
        return;
    }
    
    const id = req.params.id; //gets the bookmark/record id from the endpoint url
    const { data, error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id) //filters the bookmark that matches the record/bookmark user wants to remove
      .eq('browser_id', browserId) //filters to the specific browswer 
      .select('id, event_id, event_name, event_date, venue_name, event_url');
    if (error) { //check for errors
      console.log(`Error: ${JSON.stringify(error)}`);
      res.statusCode = 500;
      res.json({
        message: 'An error occurred when attempting to delete your data',
      });
    } else {
      console.log(`Deleted bookmark/data: ${JSON.stringify(data)}`); //added just to confirm the deleted bookmark
      res.json(data);
    }



});


//SUUMER API 


//GET endpoint to get event from Suumer API using the users' input

app.get('/events', async (req, res) => {
    console.log('Attempting to retrieve events');
    //adding the query parameters- check my project API to see explanation for each parameter if needed!
    const zip = req.query.zip; 
    const radius = req.query.radius;
    const category = req.query.category;
    const from = req.query.from; //start date
    const to = req.query.to; //end date
    console.log(req.query); //check ouptu
    
    const apiUrl = 'https://suumer.com/api/v1/events'; //the api endpoint url
    const fullUrl = `${apiUrl}?zip=${zip}&radius=${radius}&category=${category}&from=${from}&to=${to}&limit=20`; 
    console.log(fullUrl); //check 

    //adding try catch to make sure theres no errors
    try {
      const response = await fetch(fullUrl);

      if (!response.ok) {
          console.log(`Error: ${response.status}`);
          res.statusCode = response.status;
          res.json({
              message: 'An error occurred when attempting to retrieve eevent data',
          });
      } else {
          const data = await response.json();
          console.log('Successfully retrieved events');
          res.json(data);
      }
  } catch (error) {
      console.log(`Error: ${error}`);
      res.statusCode = 500;
      res.json({
          message: 'unable to retrieve data from the Suumer API',
      });
  }

});


app.listen(port, () => { //came w template for the server set up i think
  console.log(`App is available on port: ${port}`);
});
