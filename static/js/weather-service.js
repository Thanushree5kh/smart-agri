class WeatherService {
    constructor(apiKey) {
        this.apiKey = apiKey || '1bf504edcd2d26527df7109635a69f60';
        this.baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
    }

    async getWeatherByCity(city) {
        try {
            const response = await fetch(`${this.baseUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'City not found. Please check the city name and try again.');
            }
            const data = await response.json();
            console.log('Weather data for', city, ':', data);
            return data;
        } catch (error) {
            console.error('Error fetching weather data for city:', city, error);
            // Return default weather data if API fails
            return {
                main: {
                    temp: 25,  // Default temperature
                    humidity: 60,  // Default humidity
                    pressure: 1013,
                    temp_min: 22,
                    temp_max: 28
                },
                name: city || 'Bangalore',
                sys: {
                    country: 'IN'
                }
            };
        }
    }

    async getWeatherByCoords(latitude, longitude) {
        try {
            const response = await fetch(`${this.baseUrl}?lat=${latitude}&lon=${longitude}&appid=${this.apiKey}&units=metric`);
            if (!response.ok) {
                throw new Error('Unable to fetch weather data for your location.');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    }
}

// Initialize weather service with API key
const weatherService = new WeatherService('1bf504edcd2d26527df7109635a69f60');
console.log('Weather service initialized with API key');

// Function to show weather prompt
async function showWeatherPrompt() {
    const city = prompt('Please enter a city name (e.g., Bangalore, Karnataka):');
    if (!city) return null;
    
    try {
        const weatherData = await weatherService.getWeatherByCity(city);
        return {
            temperature: Math.round(weatherData.main.temp * 10) / 10, // Round to 1 decimal
            humidity: weatherData.main.humidity,
            city: weatherData.name,
            country: weatherData.sys.country
        };
    } catch (error) {
        alert(error.message);
        return null;
    }
}

// Default location (Bangalore, India)
const DEFAULT_LOCATION = {
    city: 'Bangalore',
    country: 'IN',
    lat: 12.9716,
    lon: 77.5946
};

// Function to update form fields with weather data
async function getWeatherForForm(tempFieldId, humidityFieldId) {
    try {
        // Get input elements
        const tempInput = document.getElementById(tempFieldId);
        const humidityInput = document.getElementById(humidityFieldId);
        
        if (!tempInput || !humidityInput) {
            console.error('Temperature or humidity input field not found');
            return;
        }
        
        // Save original values and input types
        const tempOriginal = tempInput.value;
        const humidityOriginal = humidityInput.value;
        const tempType = tempInput.type;
        const humidityType = humidityInput.type;
        
        // Change to text type to show loading message
        tempInput.type = 'text';
        humidityInput.type = 'text';
        tempInput.value = 'Fetching...';
        humidityInput.value = 'Fetching...';
        
        // Ask for city name
        const city = prompt('Please enter your city name (e.g., Bangalore):', 'Bangalore');
        if (!city) {
            // User cancelled or entered empty string
            throw new Error('No city specified');
        }
        
        // Get weather data for the specified city
        const weatherData = await weatherService.getWeatherByCity(city);
        
        // Update form fields
        if (weatherData && weatherData.main) {
            // Restore input types before setting values
            tempInput.type = tempType;
            humidityInput.type = humidityType;
            
            // Set the numeric values
            tempInput.value = Math.round(weatherData.main.temp * 10) / 10; // 1 decimal place
            humidityInput.value = Math.round(weatherData.main.humidity);
            
            // Show success message
            showToast('Weather data updated successfully!', 'success');
        } else {
            throw new Error('Invalid weather data received');
        }
    } catch (error) {
        console.error('Error getting weather for form:', error);
        // Restore original input types and values on error
        if (tempInput && humidityInput) {
            tempInput.type = tempType;
            humidityInput.type = humidityType;
            tempInput.value = tempOriginal;
            humidityInput.value = humidityOriginal;
        }
        showToast('Failed to fetch weather data. Using default values.', 'error');
    }
}

// Function to show toast notifications
function showToast(message, type = 'info') {
    // Create toast element if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.position = 'fixed';
        toastContainer.style.top = '20px';
        toastContainer.style.right = '20px';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast show align-items-center text-white bg-${type === 'error' ? 'danger' : 'success'} border-0`;
    toast.role = 'alert';
    toast.style.marginBottom = '10px';
    toast.style.minWidth = '250px';
    
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto-remove toast after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 150);
    }, 5000);
}

// Function to get weather for default location
async function getWeatherForDefaultLocation() {
    console.log('Using default location:', DEFAULT_LOCATION.city);
    try {
        const weatherData = await weatherService.getWeatherByCity(DEFAULT_LOCATION.city);
        return {
            temperature: Math.round(weatherData.main.temp * 10) / 10,
            humidity: weatherData.main.humidity,
            city: weatherData.name,
            country: weatherData.sys.country,
            status: 'success'
        };
    } catch (error) {
        console.error('Error getting weather for default location:', error);
        // Return default weather data
        return {
            temperature: 25,
            humidity: 60,
            city: 'Bangalore',
            country: 'IN',
            status: 'error',
            error: error.message
        };
    }

// Function to get weather for current location with fallback
async function getCurrentLocationWeather() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            console.log('Geolocation not supported, using default location...');
            getWeatherForDefaultLocation().then(resolve).catch(reject);
            return;
        }

        // Set a timeout for the geolocation request
        const options = {
            enableHighAccuracy: true,
            timeout: 5000,  // 5 seconds
            maximumAge: 0    // Force fresh location
        };

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    console.log('Got user location:', { latitude, longitude });
                    const weatherData = await weatherService.getWeatherByCoords(latitude, longitude);
                    resolve({
                        temperature: Math.round(weatherData.main.temp * 10) / 10,
                        humidity: weatherData.main.humidity,
                        city: weatherData.name,
                        country: weatherData.sys.country
                    });
                } catch (error) {
                    console.error('Error getting weather for user location, falling back to default:', error);
                    getWeatherForDefaultLocation().then(resolve).catch(reject);
                }
            },
            async (error) => {
                console.warn('Geolocation error, falling back to default location:', error.message);
                try {
                    const weatherData = await getWeatherForDefaultLocation();
                    resolve({
                        temperature: Math.round(weatherData.main.temp * 10) / 10,
                        humidity: weatherData.main.humidity,
                        city: weatherData.name,
                        country: weatherData.sys.country
                    });
                } catch (fallbackError) {
                    reject(new Error('Unable to get weather data. Please check your connection or try again later.'));
                }
            },
            options
        );
    });
}

// Function to update weather widget
function updateWeatherWidget(temperature, humidity, city, country, status = 'success') {
    const weatherWidget = document.getElementById('weather-widget');
    if (!weatherWidget) {
        console.error('Weather widget element not found');
        return;
    }

    // Clear any existing timeouts to prevent memory leaks
    if (weatherWidget.updateTimeout) {
        clearTimeout(weatherWidget.updateTimeout);
    }

    if (status === 'error') {
        weatherWidget.innerHTML = `
            <div class="weather-error text-nowrap" title="Click to refresh">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <span>Weather Unavailable</span>
            </div>
        `;
        weatherWidget.onclick = () => window.location.reload();
        return;
    }

    weatherWidget.innerHTML = `
        <div class="weather-info">
            <i class="fas fa-map-marker-alt me-2"></i>
            <span class="location">${city || 'Unknown'}, ${country || 'Unknown'}</span>
            <div class="d-flex align-items-center">
                <i class="fas fa-thermometer-half me-2"></i>
                <span class="temperature">${temperature || '--'}°C</span>
                <span class="mx-2">|</span>
                <i class="fas fa-tint me-2"></i>
                <span class="humidity">${humidity || '--'}%</span>
            </div>
        </div>
        <button id="refresh-weather" class="btn btn-sm btn-outline-light ms-2" title="Refresh weather">
            <i class="fas fa-sync-alt"></i>
        </button>
    `;

    // Set a timeout to automatically refresh the weather after 30 minutes
    weatherWidget.updateTimeout = setTimeout(() => {
        console.log('Auto-refreshing weather data...');
        initWeather();
    }, 30 * 60 * 1000); // 30 minutes

    // Add event listener to refresh button
    const refreshBtn = document.getElementById('refresh-weather');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.querySelector('i').classList.add('fa-spin');
            try {
                const weatherData = await getCurrentLocationWeather();
                updateWeatherWidget(
                    weatherData.temperature,
                    weatherData.humidity,
                    weatherData.city,
                    weatherData.country
                );
            } catch (error) {
                console.error('Error refreshing weather:', error);
                alert('Failed to refresh weather data. ' + error.message);
            } finally {
                refreshBtn.querySelector('i').classList.remove('fa-spin');
            }
        });
    }
}

// Function to auto-fill form fields
function fillWeatherForm(temperature, humidity) {
    // Try to fill crop recommendation form
    const tempField = document.getElementById('temperature') || document.getElementById('temperatureIrrigation');
    const humidityField = document.getElementById('humidity') || document.getElementById('humidityIrrigation');
    
    if (tempField) tempField.value = temperature;
    if (humidityField) humidityField.value = humidity;
}

// Global function to be called from HTML onclick
async function getWeatherForForm(temperatureFieldId, humidityFieldId) {
    try {
        const city = prompt('Please enter a city name (e.g., Bangalore, Karnataka):');
        if (!city) return;

        // Show loading state
        const weatherButton = event.target.tagName === 'BUTTON' ? event.target : event.target.closest('button');
        const originalContent = weatherButton.innerHTML;
        weatherButton.disabled = true;
        weatherButton.innerHTML = '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span> Loading...';

        const weatherData = await weatherService.getWeatherByCity(city);
        
        // Update the form fields
        const tempField = document.getElementById(temperatureFieldId);
        const humidityField = document.getElementById(humidityFieldId);
        
        if (tempField) tempField.value = Math.round(weatherData.main.temp * 10) / 10;
        if (humidityField) humidityField.value = weatherData.main.humidity;
        
        // Show success message
        const originalText = weatherButton.textContent.trim();
        weatherButton.innerHTML = '<i class="fas fa-check me-1"></i> Done!';
        setTimeout(() => {
            weatherButton.innerHTML = originalContent;
            weatherButton.disabled = false;
        }, 2000);
        
    } catch (error) {
        console.error('Error getting weather data:', error);
        alert(error.message || 'Failed to fetch weather data. Please try again.');
        
        // Reset button state
        if (weatherButton) {
            weatherButton.innerHTML = originalContent;
            weatherButton.disabled = false;
        }
    }
}

// Initialize weather widget on page load
function initializeWeatherWidget() {
    console.log('Initializing weather widget...');
    
    // Add weather widget to the page if it doesn't exist
    if (!document.getElementById('weather-widget')) {
        console.log('Creating weather widget element...');
        
        // Try to find the header/navbar first
        let container = document.querySelector('header') || document.querySelector('.navbar');
        let insertAfter = null;
        
        // If no header/navbar found, use the weather-container we added to the home page
        if (!container) {
            container = document.getElementById('weather-container');
            if (!container) {
                console.error('Could not find a suitable container for the weather widget');
                return;
            }
        } else {
            // If we're using header/navbar, we'll insert after the logo
            insertAfter = container.querySelector('.navbar-brand');
        }
        
        console.log('Using container element:', container);
        
        const weatherWidget = document.createElement('div');
        weatherWidget.id = 'weather-widget';
        weatherWidget.className = 'weather-widget d-flex align-items-center';
        weatherWidget.style.cursor = 'pointer';
        weatherWidget.title = 'Click to update location';
        
        // Style the widget
        weatherWidget.style.border = '2px solid rgba(76, 175, 80, 0.8)';
        weatherWidget.style.padding = '6px 12px';
        weatherWidget.style.borderRadius = '20px';
        weatherWidget.style.margin = '0';
        weatherWidget.style.zIndex = '1001';
        weatherWidget.style.position = 'relative';
        weatherWidget.style.background = 'rgba(0, 0, 0, 0.3)';
        weatherWidget.style.backdropFilter = 'blur(5px)';
        weatherWidget.style.color = 'white';
        weatherWidget.style.fontWeight = '500';
        weatherWidget.style.transition = 'all 0.3s ease';
        weatherWidget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
        
        // Hover effect
        weatherWidget.onmouseover = () => {
            weatherWidget.style.background = 'rgba(0, 0, 0, 0.4)';
            weatherWidget.style.transform = 'translateY(-2px)';
        };
        weatherWidget.onmouseout = () => {
            weatherWidget.style.background = 'rgba(0, 0, 0, 0.3)';
            weatherWidget.style.transform = 'translateY(0)';
        };
            
        // Add loading state
        weatherWidget.innerHTML = `
            <div class="spinner-border spinner-border-sm text-light me-2" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <span>Loading weather...</span>
        `;
        
        // Insert the widget in the appropriate location
        if (insertAfter) {
            insertAfter.after(weatherWidget);
        } else {
            container.appendChild(weatherWidget);
        }
        
return weatherWidget;
}
return document.getElementById('weather-widget');
}

// Main initialization function
async function initWeather() {
console.log('DOM fully loaded, initializing weather...');
    
// Initialize the widget
const weatherWidget = initializeWeatherWidget();
    
if (!weatherWidget) {
console.error('Failed to initialize weather widget');
return;
}
    
// Try to get weather for current location
try {
console.log('Fetching weather for current location...');
const weatherData = await getCurrentLocationWeather();
console.log('Weather data received:', weatherData);
        
updateWeatherWidget(
weatherData.temperature,
weatherData.humidity,
weatherData.city,
weatherData.country
);
        updateWeatherWidget(
            weatherData.temperature,
            weatherData.humidity,
            weatherData.city,
            weatherData.country
        );
        
        // Add click handler to refresh weather
        if (weatherWidget) {
            weatherWidget.style.cursor = 'pointer';
            weatherWidget.title = 'Click to update weather';
            weatherWidget.onclick = async () => {
                try {
                    weatherWidget.innerHTML = `
                        <div class="spinner-border spinner-border-sm text-light me-2" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <span>Updating...</span>
                    `;
                    const newWeatherData = await getCurrentLocationWeather();
                    updateWeatherWidget(
                        newWeatherData.temperature,
                        newWeatherData.humidity,
                        newWeatherData.city,
                        newWeatherData.country
                    );
                } catch (error) {
                    console.error('Error refreshing weather:', error);
                    weatherWidget.innerHTML = `
                        <div class="weather-info text-nowrap" title="Click to try again">
                            <i class="fas fa-sync-alt me-2"></i>
                            <span>Update failed. Click to retry.</span>
                        </div>
                    `;
                }
            };
        }
    } catch (error) {
        console.error('Error initializing weather widget:', error);
        if (weatherWidget) {
            weatherWidget.innerHTML = `
                <div class="weather-info text-nowrap" style="cursor: pointer;" title="Click to refresh">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    <span>${error.message || 'Weather data unavailable'}</span>
                </div>
            `;
            weatherWidget.onclick = () => window.location.reload();
        }
    }
    
    // Add weather buttons to forms
    addWeatherButtons();
}

// Start the initialization when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeather);
} else {
    initWeather();
}

// Function to add weather buttons to forms
function addWeatherButtons() {
    // Add to crop recommendation form
    const cropForm = document.getElementById('cropForm');
    if (cropForm && !document.getElementById('weather-btn-crop')) {
        const submitButton = cropForm.querySelector('button[type="submit"]');
        if (submitButton) {
            const weatherButton = document.createElement('button');
            weatherButton.type = 'button';
            weatherButton.id = 'weather-btn-crop';
            weatherButton.className = 'btn btn-outline-primary btn-lg ms-2';
            weatherButton.innerHTML = '<i class="fas fa-cloud-sun me-2"></i>Get Weather Data';
            weatherButton.onclick = async () => {
                const weatherData = await showWeatherPrompt();
                if (weatherData) {
                    fillWeatherForm(weatherData.temperature, weatherData.humidity);
                }
            };
            submitButton.parentNode.insertBefore(weatherButton, submitButton.nextSibling);
        }
    }
    
    // Add to irrigation guidance form
    const irrigationForm = document.getElementById('irrigationForm');
    if (irrigationForm && !document.getElementById('weather-btn-irrigation')) {
        const submitButton = irrigationForm.querySelector('button[type="submit"]');
        if (submitButton) {
            const weatherButton = document.createElement('button');
            weatherButton.type = 'button';
            weatherButton.id = 'weather-btn-irrigation';
            weatherButton.className = 'btn btn-outline-primary btn-lg ms-2';
            weatherButton.innerHTML = '<i class="fas fa-cloud-sun me-2"></i>Get Weather Data';
            weatherButton.onclick = async () => {
                const weatherData = await showWeatherPrompt();
                if (weatherData) {
                    fillWeatherForm(weatherData.temperature, weatherData.humidity);
                }
            };
            submitButton.parentNode.insertBefore(weatherButton, submitButton.nextSibling);
        }
    }
}

    // Add to irrigation guidance form
    const irrigationForm = document.getElementById('irrigationForm');
    if (irrigationForm && !document.getElementById('weather-btn-irrigation')) {
        const submitButton = irrigationForm.querySelector('button[type="submit"]');
        if (submitButton) {
            const weatherButton = document.createElement('button');
            weatherButton.type = 'button';
            weatherButton.id = 'weather-btn-irrigation';
            weatherButton.className = 'btn btn-outline-primary btn-lg ms-2';
            weatherButton.innerHTML = '<i class="fas fa-cloud-sun me-2"></i>Get Weather Data';
            weatherButton.onclick = async () => {
                const weatherData = await showWeatherPrompt();
                if (weatherData) {
                    fillWeatherForm(weatherData.temperature, weatherData.humidity);
                }
            };
            submitButton.parentNode.insertBefore(weatherButton, submitButton.nextSibling);
        }
    }
}
