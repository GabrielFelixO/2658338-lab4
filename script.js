// Get DOM elements
const countryInput = document.getElementById('country-input');
const searchBtn = document.getElementById('search-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const countryInfo = document.getElementById('country-info');
const borderingCountries = document.getElementById('bordering-countries');
const errorMessage = document.getElementById('error-message');

// Event listeners for search trigger
searchBtn.addEventListener('click', () => {
    const country = countryInput.value;
    if (country) {
        searchCountry(country);
    }
});

countryInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const country = countryInput.value;
        if (country) {
            searchCountry(country);
        }
    }
});

// Required: async/await for API calls
// Required: try/catch for error handling
async function searchCountry(countryName) {
    try {
        // Show loading spinner
        loadingSpinner.classList.remove('hidden');
        
        // Clear previous content
        countryInfo.innerHTML = '';
        borderingCountries.innerHTML = '';
        errorMessage.innerHTML = '';
        errorMessage.classList.add('hidden');
        
        // Required: fetch() API
        const response = await fetch(`https://restcountries.com/v3.1/name/${countryName}`);
        
        if (!response.ok) {
            throw new Error('Country not found');
        }
        
        const data = await response.json();
        const country = data[0];
        
        // Update DOM with country info
        countryInfo.innerHTML = `
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
            <img src="${country.flags.svg}" alt="${country.name.common} flag" width="150">
        `;
        
        // Handle bordering countries
        if (country.borders && country.borders.length > 0) {
            // Fetch each bordering country
            const borderPromises = country.borders.map(code => 
                fetch(`https://restcountries.com/v3.1/alpha/${code}`).then(res => res.json())
            );
            
            const borderResults = await Promise.all(borderPromises);
            
            let borderHTML = '<h3>Bordering Countries</h3>';
            borderResults.forEach(result => {
                const borderCountry = result[0];
                borderHTML += `
                    <div class="border-country">
                        <img src="${borderCountry.flags.svg}" alt="${borderCountry.name.common} flag" width="100">
                        <p>${borderCountry.name.common}</p>
                    </div>
                `;
            });
            
            borderingCountries.innerHTML = borderHTML;
        }
        
    } catch (error) {
        // Show error message
        errorMessage.textContent = 'Country not found. Please try again.';
        errorMessage.classList.remove('hidden');
    } finally {
        // Hide loading spinner
        loadingSpinner.classList.add('hidden');
    }
}