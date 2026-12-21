# PlannedOut: Discover. Plan. Go.

## Project Description

PlannedOut is a web based app that aims to assist users in finding local events through their preferences, location, and available time. To search for an event, the user needs to choose an event category, input the ZIP code, select the travel distance, and enter the date range.

Another feature provided by PlannedOut is for users to save /bookmark events that they find interesting without signing up for an account. Its main purpose is to make event search and planning much easier

## Main Features

- Find local events using the Suumer API
- Filter events by category, location, distance, and date ranges
- Display the chart breakdown of results by event category using Chart.js
- View the dates of events in a formatted view using Day.js
- Bookmark and save events, and also delete them using a Supabase database
- Retrieve previous favorites based on the user’s browse
- Visit websites of events for more info

## Target Browsers

PlannedOut is designed for any desktop and/or mobile browsers with responsive CSS for different screen sizes including:

- Google Chrome
- Safari
- Microsoft Edge
- etc…

**Note:** not all browsers have been tested, just the ones listed above

## Project Links

- **GitHub Repository:** [https://github.com/nbecerra2024/PlannedOut](https://github.com/nbecerra2024/PlannedOut)
- **Live Application:** [https://plannedout.vercel.app](https://plannedout.vercel.app)

## Developer Manual

For details on installation, requirements, server setup, API endpoints, testing, and further development, please look at the [Developer Manual](#technical-documentation), which there is a copy in the [docs folder](docs/DeveloperManual.md).



# Technical Documentation

## Technologies Used

### Frontend

- HTML – Structures the content across the four application pages.
- CSS – Provides consistent styling, layouts, and responsive design.
- JavaScript – Handles user interactions, API requests, and dynamic content.
- Day.js – Formats event dates into a more readable format.
- Chart.js – Visualizes the distribution of event search results by category.

### Backend

- Node.js: Provides the server-side JavaScript environment
- Express.js: Handles server routes and API requests
- Supabase: stores and manages bookmarked events
- Suumer API: Provides local event information
- Vercel: Hosts/deploys the web application

---

## Installation and Dependencies

### 1. Clone the repository

```bash
git clone https://github.com/nbecerra2024/PlannedOut.git
cd PlannedOut
```

### 2. Install the required dependencies

Make sure Node.js and npm are installed before running the following command:

```bash
npm install
```

**Backend dependencies include:**

- `express`
- `body-parser`
- `@supabase/supabase-js`
- `dotenv`
- `nodemon`

**The frontend libraries-** Day.js and Chart.js, are imported through CDN links in the HTML files

### 3. Configure the environment variables

Create your own separate `.env` file in the root directory of the project and include the following environment variables:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_server_key
```

### 4. Configure the Supabase database

Create and fill out a table named `bookmarks` in Supabase with the following columns:

| **Column** | **Data Type** |
| ---------- | ------------- |
| id         | int8          |
| event_id   | text          |
| event_name | text          |
| event_date | date          |
| venue_name | text          |
| event_url  | text          |
| browser_id | text          |

- The `id` column is the primary key and is automatically generated

---

## Running the Application

To start the server locally, run:

```bash
npm start
```

**OR**

```bash
npm.cmd start
```

Once the server is running, open:

[http://localhost:3000](http://localhost:3000)

---

## API Endpoints

The application uses four backend API endpoints to communicate with the external API and Supabase database.

Table breaks down each method and its purpose

| **HTTP Method** | **Endpoint**   | **Purpose** |
| --------------- | -------------- | ----------- |
| GET             | `/events`        | Retrieves event information from the Suumer API |
| GET             | `/bookmarks`     | Retrieves bookmarks associated with the current browser |
| POST            | `/bookmarks`     | Inserts a new bookmark into Supabase |
| DELETE          | `/bookmarks/:id` | Removes a specific bookmark associated with the current browser |

### GET /events

Fetches local events from Suumer API, using the selected filters by the user

**Query Parameters:**

- `zip`: ZIP code of the user
- `radius`: Travel distance preference in miles
- `category`: Selected event category
- `from` :Start date
- `to`: End date

The server fetches a limit of 20 events for each request

### GET /bookmarks

Fetches bookmarked events stored in Supabase based on the browser ID obtained from the `x-browser-id` request header

### POST /bookmarks

Saves a bookmarked event in Supabase

**Request body includes:**

- `eventId`
- `eventName`
- `eventDate`
- `venueName`
- `eventUrl`

The browser identifier can be obtained from the `x-browser-id` request header

### DELETE /bookmarks/:id

Removes bookmarked event based on its database ID and the browser identifier provided through the request header

---

## Browser-Specific Bookmarking

Rather than having to make users sign up for accounts, PlannedOut creates a unique browser ID with the help of `crypto.randomUUID()`, which is stored via the browser’s `localStorage` API. This ID is reused while fetching, adding, and deleting bookmarks. In this way, separate lists of bookmarked events can be maintained for each browser

---

## Testing the Application

Currently, the testing of the application is done manually and not by using automated tests. In order to test the application:

1. Run the server using `npm start`
2. Access the application from the link: [http://localhost:3000](http://localhost:3000)
3. Use filters to search for events and check whether the results and the chart have been displayed correctly
4. Bookmark an event and then access the Bookmarked Events page and check whether te bookmark has been added
5. Refresh the page and check whether the bookmark still exists
6. Delete the bookmarked event

---

## Known Limitations

Availability and accuracy depend on the data available provided from the Suumer API

- Certain events can lack information such as missing info on the venue, admission, or time
- The search of events is limited to 20 results per request
- Bookmarks are browser-based and not linked to a user's account
- Deleting the browser cache can prevent the user from accessing their preivous saved bookmarks
- Ticket purchases can't be done using the PlannedOut website
- Users can create duplicate bookmarks
- Browser tests haven't yet been completed for full compatibility and safety

## Potential improvements

- Adding user accounts and authentication
- view bookmarks from multiple devices
- No duplication of bookmarks
- Additional types of events and filtering options- probably from another API database
- Input validation and security safeguards
- Maybe adding interactive maps of event locations

---

## Resources and References

### Course Materials

- Course lecture materials and previous assignments
- INST377 Week 13 Sample App: [https://github.com/anmoldash98/inst377-week13-sampleapp-fa26](https://github.com/anmoldash98/inst377-week13-sampleapp-fa26)

### External Documentation

- Suumer API: [https://suumer.com/api](https://suumer.com/api)
- Supabase JavaScript Documentation: [https://supabase.com/docs/reference/javascript/introduction](https://supabase.com/docs/reference/javascript/introduction)
- Express.js: [https://expressjs.com/](https://expressjs.com/)
- Chart.js: [https://www.chartjs.org/docs/latest/](https://www.chartjs.org/docs/latest/)
- Day.js: [https://day.js.org/docs/en/installation/browser](https://day.js.org/docs/en/installation/browser)
- Reddit Search Forums
- MDN localStorage: [https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- MDN Storage.getItem(): [https://developer.mozilla.org/en-US/docs/Web/API/Storage/getItem](https://developer.mozilla.org/en-US/docs/Web/API/Storage/getItem)
- MDN Storage.setItem(): [https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem](https://developer.mozilla.org/en-US/docs/Web/API/Storage/setItem)
- MDN crypto.randomUUID(): [https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)
- MDN Fetch API: [https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- MDN Viewport Metadata: [https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)
- MDN Media Queries: [https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)
- MDN Object Fit: [https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit)