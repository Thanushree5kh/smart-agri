class FarmerGuide {
    constructor() {
        // Check if farmer guide already exists
        if (document.getElementById('farmer-guide')) {
            return;
        }

        this.messages = {
            // Crop Recommendation Fields
            'cropName': 'Enter the name of your crop, like "Tomato", "Rice", "Wheat", or "Maize". Be specific for better recommendations! Examples: Cherry Tomato, Basmati Rice, Golden Wheat',
            'nitrogen': 'Nitrogen levels in kg/ha. Essential for leaf growth. Examples: 50-80 kg/ha for vegetables, 100-150 kg/ha for cereals',
            'phosphorus': 'Phosphorus levels in kg/ha. Important for root development. Examples: 30-60 kg/ha for most crops',
            'potassium': 'Potassium levels in kg/ha. Helps with disease resistance. Examples: 40-80 kg/ha typical range',
            'ph': 'Soil pH level (0-14). Most crops prefer 6.0-7.0. Examples: 6.5 (slightly acidic), 7.0 (neutral), 7.5 (slightly alkaline)',
            'soilType': 'Select your soil type. Examples: Clay (retains water), Loam (ideal), Sandy (drains fast), Silty (fertile)',
            'temperature': 'Current temperature in Celsius. Affects crop selection. Examples: 25°C (tropical), 15°C (temperate), 35°C (hot)',
            'humidity': 'Humidity percentage. Important for disease risk. Examples: 60% (moderate), 80% (high - disease risk), 40% (low)',
            'rainfall': 'Annual rainfall in mm. Critical for crop selection. Examples: 500mm (dry), 1000mm (moderate), 2000mm (high)',
            
            // Irrigation Guidance Fields
            'cropTypeIrrigation': 'Select your crop category for irrigation needs. Examples: Vegetable (moderate water), Fruit (high water), Cereal (varies), Flower (regular water)',
            'soilTypeIrrigation': 'Your soil type affects water retention. Examples: Clay (holds water long), Loam (balanced drainage), Sandy (drains quickly), Silty (moderate retention)',
            'temperatureIrrigation': 'Current temperature in Celsius. Affects irrigation scheduling. Examples: 25°C (normal), 35°C (increase water), 15°C (reduce water)',
            'humidityIrrigation': 'Current humidity percentage. High humidity reduces irrigation needs. Examples: 80% (skip irrigation), 40% (water needed), 60% (normal)',
            
            // Pesticide Advisor Fields
            'pestType': 'Enter the pest you\'re facing. Examples: Aphids, Whiteflies, Thrips, Spider Mites, Caterpillars, Beetles',
            'severity': 'Infestation severity (1-5). 1=Few pests, 3=Moderate damage, 5=Severe infestation',
            'soilTypePest': 'Your soil type affects pesticide effectiveness. Examples: Clay (slower absorption), Loam (balanced), Sandy (fast drainage)',
            
            // Disease Detection Fields (image upload)
            'imageUpload': 'Upload a clear image of the affected plant part. Examples: Yellowing leaves, Spots on fruits, Wilting stems, Discolored patches',
            'selectImageBtn': 'Click to select an image from your device. Make sure the disease symptoms are clearly visible',
            
            // Government Schemes Fields
            'state': 'Select your state for relevant schemes. Examples: Maharashtra, Punjab, Gujarat, Uttar Pradesh, Tamil Nadu',
            'category': 'Scheme category you\'re interested in. Examples: Subsidy, Loan, Insurance, Training, Equipment',
            'land_size': 'Your landholding size. Examples: Small (<2ha), Medium (2-10ha), Large (>10ha)',
            
            // Crop Profitability Fields
            'crop_name': 'Enter the crop name for profit analysis. Examples: Paddy (Rice), Wheat, Cotton, Tomatoes, Onions, Sugarcane',
            'area': 'Cultivation area in acres. Examples: 1 acre (small), 5 acres (medium), 10 acres (large)',
            'total_investment': 'Total investment per acre in rupees. This includes: Seeds (25%), Inputs like fertilizers & pesticides (30%), Labor & irrigation (25%), Machinery & transport (20%). Examples: ₹22,000 (paddy), ₹25,000 (cotton), ₹30,000 (vegetables)',
            'yield_per_acre': 'Expected yield per acre in quintals. Examples: 25 quintals (paddy), 20 quintals (wheat), 15 quintals (cotton)',
            'market_price': 'Current market price per quintal in rupees. Examples: ₹2,200 (paddy), ₹2,500 (wheat), ₹6,000 (cotton)',
            
            // Default message
            'default': 'Hi there! I\'m your farming assistant. Hover over any field for guidance and examples on what to input!'
        };
        
        this.init();
        
        // Show default message after a short delay
        setTimeout(() => {
            this.showMessage('default');
        }, 1000);
    }

    init() {
        this.createFarmerElement();
        this.setupFormGuides();
        this.setupEventListeners();
    }

    createFarmerElement() {
        this.farmerElement = document.createElement('div');
        this.farmerElement.id = 'farmer-guide';
        this.farmerElement.className = 'farmer-guide';
        this.farmerElement.innerHTML = `
            <div class="farmer-message-container">
                <div class="farmer-message">${this.messages['default']}</div>
            </div>
            <div class="farmer-avatar">
                <i class="fas fa-user-tie"></i>
            </div>
        `;
        document.body.appendChild(this.farmerElement);
        
        // Add show class after a small delay to trigger the animation
        setTimeout(() => {
            this.farmerElement.classList.add('show');
        }, 100);
    }

    setupEventListeners() {
        // Toggle message on avatar click
        const avatar = this.farmerElement.querySelector('.farmer-avatar');
        if (avatar) {
            avatar.addEventListener('click', () => {
                this.toggleMessage();
            });
        }
    }

    setupFormGuides() {
        // Add event listeners to all form elements
        Object.keys(this.messages).forEach(fieldId => {
            if (fieldId !== 'default') {
                const element = document.getElementById(fieldId);
                if (element) {
                    element.addEventListener('focus', () => this.showMessage(fieldId));
                    element.addEventListener('mouseenter', () => this.showMessage(fieldId));
                    element.addEventListener('mouseleave', () => this.showMessage('default'));
                    element.addEventListener('blur', () => this.showMessage('default'));
                }
            }
        });
    }

    showMessage(messageKey) {
        const messageElement = this.farmerElement?.querySelector('.farmer-message');
        if (messageElement && this.messages[messageKey]) {
            messageElement.textContent = this.messages[messageKey];
            // Show the message container when updating message
            const container = this.farmerElement?.querySelector('.farmer-message-container');
            if (container) {
                container.style.opacity = '1';
                container.style.transform = 'translateY(0)';
                // Auto-hide after 5 seconds for non-default messages
                if (messageKey !== 'default') {
                    clearTimeout(this.hideTimeout);
                    this.hideTimeout = setTimeout(() => {
                        this.hideMessage();
                    }, 5000);
                }
            }
        }
    }

    hideMessage() {
        const container = this.farmerElement?.querySelector('.farmer-message-container');
        if (container) {
            container.style.opacity = '0';
            container.style.transform = 'translateY(20px)';
        }
    }

    toggleMessage() {
        const container = this.farmerElement?.querySelector('.farmer-message-container');
        if (container) {
            if (container.style.opacity === '1') {
                this.hideMessage();
            } else {
                this.showMessage('default');
            }
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Remove any existing farmer guide elements
    const existingGuide = document.getElementById('farmer-guide');
    if (existingGuide) {
        existingGuide.remove();
    }
    
    // Initialize new farmer guide
    window.farmerGuide = new FarmerGuide();
});
