//in order to have seperate saved bookmarks without needing to have make user accounts, I had to use browser APIs which I had to look online
// Retrieves or creates a unique identifier for the browser

function getBrowserId() {
    // Checks the browser's local storage for an existing identifier
    // localStorage.getItem() retrieves previously stored browser information
    let browserId = localStorage.getItem('browserId'); 

    // If there isn't one, generates and stores a random identifier
    if (!browserId) {
        browserId = crypto.randomUUID(); //creates a random ID, and apparently safer to use than just doing math.random()
        localStorage.setItem('browserId', browserId);
    }
    return browserId; //returns the same ID for any future bookmark requests
}

// had to use external references to MDN- localstorage, Storage.getItem(), Storage.setItem(), crypto.randomUUID()