'use strict';

const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const developerInput = document.getElementById('developer');
const searchButton = document.getElementById('searchButton');
const gamesGrid = document.getElementById('gamesGrid');
const apiKeyInput = document.getElementById('apiKey');
const saveApiKeyButton = document.getElementById('saveApiKeyButton');
const apiKeyStatus = document.getElementById('apiKeyStatus');

const API_URL = 'https://api.rawg.io/api/';

function displayGames(games) {
    gamesGrid.innerHTML = '';
    if (!games || games.length === 0) {
        gamesGrid.innerHTML = '<p>No games found for the selected criteria.</p>';
        return;
    }

    games.forEach(game => {
        const gameCard = document.createElement('div');
        gameCard.className = 'game-card';

        const gameImage = document.createElement('img');
        gameImage.src = game.background_image || ''; // Use a placeholder if you have one
        gameImage.alt = game.name;

        const gameTitle = document.createElement('h3');
        gameTitle.textContent = game.name;

        const releaseDate = document.createElement('p');
        releaseDate.textContent = `Released: ${game.released || 'N/A'}`;

        gameCard.appendChild(gameImage);
        gameCard.appendChild(gameTitle);
        gameCard.appendChild(releaseDate);

        gamesGrid.appendChild(gameCard);
    });
}

function saveApiKey() {
    const apiKey = apiKeyInput.value;
    if (!apiKey) {
        apiKeyStatus.textContent = 'Key cannot be empty.';
        apiKeyStatus.style.color = 'red';
        return;
    }

    chrome.storage.sync.set({ rawgApiKey: apiKey }, () => {
        apiKeyStatus.textContent = 'Saved!';
        apiKeyStatus.style.color = 'green';
        setTimeout(() => { apiKeyStatus.textContent = ''; }, 3000);
    });
}

function getApiKey() {
    return new Promise((resolve) => {
        chrome.storage.sync.get(['rawgApiKey'], (result) => {
            resolve(result.rawgApiKey);
        });
    });
}

async function getGames() {
    const apiKey = await getApiKey();
    if (!apiKey) {
        gamesGrid.innerHTML = '<p>Please save your RAWG API key first.</p>';
        return;
    }

    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    const developer = developerInput.value;

    const params = new URLSearchParams();

    if (startDate) {
        params.append('dates', `${startDate},${endDate || startDate}`);
    }
    if (developer) {
        params.append('developers', developer);
    }
    params.append('key', apiKey);

    const url = `${API_URL}games?${params.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error(`HTTP error! status: ${response.status} (Invalid API Key?)`);
            }
            throw new Error(`HTTP error! status: ${response.status} `);
        }
        const data = await response.json();
        displayGames(data.results);
    } catch (error) {
        console.error("Could not fetch games:", error);
        gamesGrid.innerHTML = `<p>Failed to load games. ${error.message}</p>`;
    }
}

// Function to initialize the popup
async function init() {
    const apiKey = await getApiKey();
    if (apiKey) {
        apiKeyInput.value = apiKey;
    }
    getGames();
}

saveApiKeyButton.addEventListener('click', saveApiKey);
searchButton.addEventListener('click', getGames);


document.addEventListener('DOMContentLoaded', init);