# 🌱 AgriAI - Smart Farming Assistant

AgriAI is a comprehensive web-based farming assistant that helps farmers make informed agricultural decisions through data-driven recommendations and expert guidance.

## ✨ Features

### 1. 🌾 Crop Recommendation System
- **Comprehensive Database**: 65+ crops including vegetables, fruits, flowers, and cereals
- **Smart Matching**: Advanced algorithm considering NPK levels, pH, temperature, humidity, rainfall, and soil type
- **Visual Results**: Match percentage and detailed reasoning for each recommendation
- **Multiple Categories**: Filter by vegetable, fruit, cereal, or flower types

### 2. 💧 Irrigation Guidance
- **Personalized Scheduling**: Customized watering schedules based on crop type and conditions
- **Water Amount Calculations**: Precise water requirements in liters per acre and mm per week
- **Environmental Factors**: Adjustments based on temperature, humidity, and soil type
- **Efficiency Tips**: Best practices for water conservation and optimal irrigation methods

### 3. 🐛 Pesticide Recommendations
- **Crop-Specific Guidance**: Tailored pesticide suggestions for different crops and pests
- **Safety Information**: Proper dosage, safety periods, and application precautions
- **Target Pests**: Specific pest identification and treatment recommendations
- **Usage Guidelines**: Best practices for effective and safe pesticide application

### 4. 💰 Crop Profitability Analysis
- **Market Insights**: Profitability analysis based on region, season, and crop type
- **Cost-Benefit Analysis**: Detailed financial projections and ROI calculations
- **Regional Adaptation**: Location-specific crop recommendations and market trends

### 5. 🏛️ Government Schemes
- **Policy Information**: Access to agricultural subsidies and government programs
- **Eligibility Guidance**: Information on qualification criteria and application processes
- **Regional Programs**: Location-based government agricultural initiatives

### 6. 📚 Educational Resources
- **About Us**: Information about AgriAI and its mission
- **Interactive Farmer Guide**: AI-powered assistant for form guidance and tips
- **Real-time Support**: Contextual help and recommendations throughout the application

## 🛠️ Tech Stack

### Backend
- **Framework**: Flask (Python)
- **Key Libraries**:
  - Flask-CORS for handling cross-origin requests
  - scikit-learn for machine learning and data processing
  - Requests for API communications
  - python-dotenv for environment variable management

### Frontend
- **UI Framework**: Bootstrap 5.1.3 (CDN)
- **JavaScript**: Vanilla JavaScript with jQuery 3.6.0 (CDN)
- **Icons**: Font Awesome 6.4.2 (CDN)
- **Styling**: Custom CSS with responsive design
- **Interactive Components**: Dynamic forms, tooltips, and real-time feedback

### External Dependencies
- **Bootstrap 5.1.3**: UI components and responsive design
- **jQuery 3.6.0**: DOM manipulation and AJAX requests
- **Font Awesome 6.4.2**: Professional icons and visual elements

## 📂 Project Structure

```
agri-ai/
├── app.py                     # Main Flask application with all API endpoints
├── requirements.txt           # Python dependencies
├── README.md                  # This file
├── .env.example               # Example environment variables
├── data/                      # Data files
│   └── agriculture_data.csv   # Agricultural dataset for profitability analysis
├── static/                    # Static assets
│   ├── css/
│   │   └── style.css          # Custom styling with dark theme support
│   ├── js/
│   │   ├── main.js            # Main application logic and API calls
│   │   ├── crop.js            # Crop recommendation functionality
│   │   ├── irrigation.js      # Irrigation guidance calculations
│   │   ├── pesticide.js       # Pesticide recommendation system
│   │   ├── pesticide_info.js  # Pesticide information display
│   │   ├── profitability.js   # Crop profitability analysis
│   │   └── farmer-guide.js    # Interactive farmer assistant
│   └── images/                # Image assets (placeholder)
└── templates/                 # HTML templates
    ├── base.html              # Base template with Bootstrap and navigation
    ├── index.html             # Home page with feature overview
    ├── crop_recommendation.html # Crop recommendation interface
    ├── irrigation_guidance.html # Irrigation guidance tools
    ├── pesticide_suggestion.html # Pesticide recommendation system
    ├── pesticide_information.html # Detailed pesticide information
    ├── disease_detection.html  # Disease detection interface
    ├── government_schemes.html  # Government schemes information
    └── about_us.html          # About page and company information
```

## � Environment Variables

The application requires the following environment variables to be set in a `.env` file:

```
FLASK_SECRET_KEY=your-secret-key-here
KINDWISE_API_KEY=your-kindwise-api-key
```

## �🚀 Quick Start

### Prerequisites
- Python 3.7+
- pip package manager

### Setup and Installation
1. **Create and activate virtual environment**
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate
   
   # macOS/Linux
   # python3 -m venv venv
   # source venv/bin/activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   Create a `.env` file in the project root with your API keys:
   ```
   FLASK_SECRET_KEY=your-secret-key-here
   KINDWISE_API_KEY=your-kindwise-api-key
   ```

4. **Run the Application**
   ```bash
   python app.py
   ```
   Visit `http://127.0.0.1:5000` in your browser.

## 📋 Dependencies

### Core Dependencies
- Flask (>=2.3.0) - Web framework
- Flask-CORS (>=4.0.0) - Cross-origin resource sharing
- scikit-learn (>=1.2.0) - Machine learning utilities
- requests (>=2.28.0) - HTTP library for API calls
- python-dotenv (>=1.0.0) - Environment variable management

### Development Dependencies
- pytest (>=7.0.0) - Testing framework
- black (>=22.0.0) - Code formatter
- pylint (>=2.15.0) - Code linter

### External CDN Dependencies
- Bootstrap 5.1.3 - UI framework and components
- jQuery 3.6.0 - JavaScript library for DOM manipulation
- Font Awesome 6.4.2 - Icon library

## 🌟 Key Features in Detail

### Crop Recommendation Algorithm
- **Multi-parameter Analysis**: Considers 7+ factors for accurate recommendations
- **Flexible Matching**: Handles variations in soil types and environmental conditions
- **Scoring System**: Weighted algorithm for optimal crop selection
- **Detailed Reporting**: Provides match percentages and reasoning

### Irrigation Intelligence
- **Dynamic Calculations**: Adjusts water needs based on real-time conditions
- **Multiple Units**: Supports both metric and imperial measurements
- **Soil Type Adaptation**: Customizes schedules for different soil types
- **Conservation Focus**: Promotes water-efficient farming practices

### Comprehensive Database
- **65+ Crops**: Extensive coverage of vegetables, fruits, flowers, and cereals
- **Detailed Parameters**: Each crop includes optimal growing conditions
- **Local Adaptation**: Considers regional variations and climate differences

## 🤝 Contributing

This project is designed to be a comprehensive farming assistant. Contributions for additional crop data, regional adaptations, or new features are welcome.

## 📄 License

This project is open source and available under standard licensing terms.

## 🙏 Acknowledgments

This project was built using:
- Flask web framework for robust backend development
- Bootstrap for responsive and modern UI design
- Font Awesome for professional iconography
- scikit-learn for machine learning capabilities
- Comprehensive agricultural research and farmer expertise

---

*Empowering farmers with intelligent, data-driven agricultural decisions.*
