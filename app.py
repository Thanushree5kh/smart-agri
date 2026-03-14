from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_cors import CORS, cross_origin
from sklearn.preprocessing import LabelEncoder
import base64
import requests
import os
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Kindwise API Configuration
KINDWISE_API_KEY = 'awYOqh07w615a3jtrUriMLvRrLKmXUI1BmnuJfqoG3jVULF0cW'
KINDWISE_API_URL = 'https://crop.kindwise.com/api/v1/identification'

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'  # Change this to a secure secret key

# Configure CORS for development
cors = CORS(app, resources={
    r"/api/*": {
        "origins": "*",  # Allow all origins for development
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"],
        "supports_credentials": False,
        "automatic_options": True
    }
})

# ===================== CROP RECOMMENDATION =====================
class CropRecommender:
    def __init__(self):
        self.crops = self._load_crop_data()
        self.le = LabelEncoder()
        
    def _load_crop_data(self):
        # ===================== VEGETABLES (15) =====================
        vegetables = [
            # Leafy Greens
            {'name': 'Spinach', 'type': 'Vegetable', 'min_n': 50, 'max_n': 100, 'min_p': 25, 'max_p': 50,
             'min_k': 40, 'max_k': 80, 'min_temp': 10, 'max_temp': 24, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Nutrient-rich leafy green vegetable'},
            
            {'name': 'Lettuce', 'type': 'Vegetable', 'min_n': 45, 'max_n': 90, 'min_p': 20, 'max_p': 45,
             'min_k': 40, 'max_k': 75, 'min_temp': 7, 'max_temp': 24, 'min_humidity': 65,
             'max_humidity': 85, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 25, 'max_rainfall': 90,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Cool-weather crop used in salads'},
            
            # Root Vegetables
            {'name': 'Carrot', 'type': 'Vegetable', 'min_n': 40, 'max_n': 80, 'min_p': 20, 'max_p': 50,
             'min_k': 50, 'max_k': 100, 'min_temp': 8, 'max_temp': 30, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy_loam'], 'description': 'Root vegetable rich in beta-carotene'},
            
            {'name': 'Potato', 'type': 'Vegetable', 'min_n': 60, 'max_n': 120, 'min_p': 30, 'max_p': 60,
             'min_k': 80, 'max_k': 150, 'min_temp': 10, 'max_temp': 25, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 5.0, 'max_ph': 6.0, 'min_rainfall': 50, 'max_rainfall': 120,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Starchy tuber crop, staple food worldwide'},
            
            # Fruiting Vegetables
            {'name': 'Tomato', 'type': 'Vegetable', 'min_n': 60, 'max_n': 110, 'min_p': 30, 'max_p': 60,
             'min_k': 70, 'max_k': 120, 'min_temp': 15, 'max_temp': 30, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 100,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Versatile fruit used in cuisines worldwide'},
            
            {'name': 'Cucumber', 'type': 'Vegetable', 'min_n': 50, 'max_n': 100, 'min_p': 25, 'max_p': 50,
             'min_k': 60, 'max_k': 110, 'min_temp': 18, 'max_temp': 32, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 90,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Refreshing vegetable often used in salads'},
            
            # Additional vegetables
            {'name': 'Bell Pepper', 'type': 'Vegetable', 'min_n': 55, 'max_n': 100, 'min_p': 25, 'max_p': 50,
             'min_k': 60, 'max_k': 110, 'min_temp': 18, 'max_temp': 30, 'min_humidity': 55,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 100,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Colorful vegetable available in various colors'},
            
            {'name': 'Broccoli', 'type': 'Vegetable', 'min_n': 50, 'max_n': 100, 'min_p': 30, 'max_p': 60,
             'min_k': 50, 'max_k': 100, 'min_temp': 5, 'max_temp': 24, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 100,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Nutrient-rich green vegetable with dense flower heads'},
            
            {'name': 'Onion', 'type': 'Vegetable', 'min_n': 40, 'max_n': 80, 'min_p': 20, 'max_p': 50,
             'min_k': 50, 'max_k': 100, 'min_temp': 10, 'max_temp': 30, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Bulb vegetable with a strong flavor, used in many cuisines'},
            
            {'name': 'Cabbage', 'type': 'Vegetable', 'min_n': 45, 'max_n': 90, 'min_p': 25, 'max_p': 50,
             'min_k': 50, 'max_k': 100, 'min_temp': 5, 'max_temp': 24, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 40, 'max_rainfall': 120,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Leafy vegetable that forms a dense-leaved head'},
            
            {'name': 'Eggplant', 'type': 'Vegetable', 'min_n': 50, 'max_n': 100, 'min_p': 25, 'max_p': 50,
             'min_k': 60, 'max_k': 120, 'min_temp': 18, 'max_temp': 32, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 6.5, 'min_rainfall': 40, 'max_rainfall': 100,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Purple, egg-shaped vegetable used in various cuisines'}
        ]
        
        # ===================== FRUITS (15) =====================
        fruits = [
            # Citrus Fruits
            {'name': 'Orange', 'type': 'Fruit', 'min_n': 50, 'max_n': 100, 'min_p': 20, 'max_p': 50,
             'min_k': 100, 'max_k': 150, 'min_temp': 12, 'max_temp': 35, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 100, 'max_rainfall': 250,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Juicy citrus fruit rich in vitamin C'},
            
            # Tropical Fruits
            {'name': 'Mango', 'type': 'Fruit', 'min_n': 60, 'max_n': 120, 'min_p': 25, 'max_p': 60,
             'min_k': 80, 'max_k': 150, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 5.5, 'max_ph': 7.5, 'min_rainfall': 80, 'max_rainfall': 300,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Sweet tropical fruit with a single large seed'},
            
            # Additional fruits
            {'name': 'Apple', 'type': 'Fruit', 'min_n': 40, 'max_n': 90, 'min_p': 20, 'max_p': 50,
             'min_k': 70, 'max_k': 120, 'min_temp': 5, 'max_temp': 25, 'min_humidity': 45,
             'max_humidity': 75, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 50, 'max_rainfall': 180,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Popular temperate fruit with many varieties'},
             
            {'name': 'Banana', 'type': 'Fruit', 'min_n': 60, 'max_n': 120, 'min_p': 25, 'max_p': 60,
             'min_k': 80, 'max_k': 150, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 70, 'max_rainfall': 250,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Tropical fruit with soft, sweet flesh'},
             
            {'name': 'Grapes', 'type': 'Fruit', 'min_n': 50, 'max_n': 100, 'min_p': 25, 'max_p': 50,
             'min_k': 60, 'max_k': 120, 'min_temp': 15, 'max_temp': 35, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 120,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Vine fruit used for eating fresh, raisins, and winemaking'},
             
            {'name': 'Strawberry', 'type': 'Fruit', 'min_n': 45, 'max_n': 90, 'min_p': 25, 'max_p': 50,
             'min_k': 50, 'max_k': 100, 'min_temp': 5, 'max_temp': 26, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 6.8, 'min_rainfall': 40, 'max_rainfall': 120,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Sweet red fruit grown on low-lying plants'},
             
            {'name': 'Watermelon', 'type': 'Fruit', 'min_n': 60, 'max_n': 120, 'min_p': 30, 'max_p': 60,
             'min_k': 70, 'max_k': 130, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 50, 'max_rainfall': 150,
             'soil_type': ['sandy_loam'], 'description': 'Large, juicy fruit with high water content'}
        ]
        
        # ===================== FLOWERS (15) =====================
        flowers = [
            # Popular Flowers
            {'name': 'Rose', 'type': 'Flower', 'min_n': 50, 'max_n': 100, 'min_p': 30, 'max_p': 60,
             'min_k': 60, 'max_k': 120, 'min_temp': 10, 'max_temp': 30, 'min_humidity': 40,
             'max_humidity': 80, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 30, 'max_rainfall': 120,
             'soil_type': ['loam', 'clay_loam'], 'description': 'Classic flowering plant with fragrant blooms'},
            
            {'name': 'Sunflower', 'type': 'Flower', 'min_n': 40, 'max_n': 90, 'min_p': 25, 'max_p': 50,
             'min_k': 50, 'max_k': 100, 'min_temp': 15, 'max_temp': 35, 'min_humidity': 30,
             'max_humidity': 70, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 40, 'max_rainfall': 150,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Tall annual plant with large yellow flowers'},
            
            # Additional flowers
            {'name': 'Tulip', 'type': 'Flower', 'min_n': 40, 'max_n': 80, 'min_p': 20, 'max_p': 45,
             'min_k': 45, 'max_k': 90, 'min_temp': 5, 'max_temp': 20, 'min_humidity': 40,
             'max_humidity': 75, 'min_ph': 6.0, 'max_ph': 7.0, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Spring-blooming perennial with showy flowers'},
             
            {'name': 'Orchid', 'type': 'Flower', 'min_n': 30, 'max_n': 70, 'min_p': 15, 'max_p': 40,
             'min_k': 40, 'max_k': 80, 'min_temp': 18, 'max_temp': 28, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.5, 'max_ph': 6.5, 'min_rainfall': 50, 'max_rainfall': 150,
             'soil_type': ['bark_mix', 'sphagnum_moss'], 'description': 'Exotic flowering plant with diverse species'},
             
            {'name': 'Lavender', 'type': 'Flower', 'min_n': 30, 'max_n': 70, 'min_p': 15, 'max_p': 40,
             'min_k': 35, 'max_k': 75, 'min_temp': 10, 'max_temp': 30, 'min_humidity': 30,
             'max_humidity': 70, 'min_ph': 6.5, 'max_ph': 7.5, 'min_rainfall': 20, 'max_rainfall': 80,
             'soil_type': ['sandy', 'sandy_loam'], 'description': 'Fragrant herb with purple flowers, used in perfumes'},
             
            {'name': 'Marigold', 'type': 'Flower', 'min_n': 35, 'max_n': 75, 'min_p': 15, 'max_p': 45,
             'min_k': 40, 'max_k': 85, 'min_temp': 15, 'max_temp': 32, 'min_humidity': 40,
             'max_humidity': 80, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 30, 'max_rainfall': 120,
             'soil_type': ['loam', 'sandy_loam'], 'description': 'Brightly colored flowers that bloom in warm seasons'},
             
            {'name': 'Daisy', 'type': 'Flower', 'min_n': 30, 'max_n': 70, 'min_p': 15, 'max_p': 40,
             'min_k': 35, 'max_k': 75, 'min_temp': 5, 'max_temp': 25, 'min_humidity': 40,
             'max_humidity': 75, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 40, 'max_rainfall': 100,
             'soil_type': ['loam', 'sandy_loam'], 'description': 'Classic perennial with white petals and yellow center'}
        ]
        
        # ===================== CEREALS (20) =====================
        cereals = [
            # Rice varieties
            {'name': 'Basmati Rice', 'type': 'Cereal', 'min_n': 80, 'max_n': 110, 'min_p': 35, 'max_p': 60,
             'min_k': 35, 'max_k': 60, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 65,
             'max_humidity': 90, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 120, 'max_rainfall': 250,
             'soil_type': ['clay_loam', 'silty_loam'], 'description': 'Aromatic long-grain rice variety known for its fragrance'},
            
            {'name': 'Brown Rice', 'type': 'Cereal', 'min_n': 75, 'max_n': 100, 'min_p': 30, 'max_p': 55,
             'min_k': 35, 'max_k': 60, 'min_temp': 18, 'max_temp': 32, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 100, 'max_rainfall': 200,
             'soil_type': ['loam', 'silty_loam'], 'description': 'Whole grain rice with only the husk removed'},
            
            # Wheat varieties
            {'name': 'Durum Wheat', 'type': 'Cereal', 'min_n': 60, 'max_n': 90, 'min_p': 25, 'max_p': 50,
             'min_k': 35, 'max_k': 60, 'min_temp': 10, 'max_temp': 25, 'min_humidity': 50,
             'max_humidity': 70, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 50, 'max_rainfall': 150,
             'soil_type': ['loam', 'clay_loam'], 'description': 'Hard wheat used primarily for pasta and semolina'},
            
            {'name': 'Emmer Wheat', 'type': 'Cereal', 'min_n': 50, 'max_n': 80, 'min_p': 20, 'max_p': 45,
             'min_k': 30, 'max_k': 55, 'min_temp': 12, 'max_temp': 28, 'min_humidity': 45,
             'max_humidity': 70, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 130,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Ancient wheat variety with high protein content'},
            
            # Corn/Maize varieties
            {'name': 'Sweet Corn', 'type': 'Cereal', 'min_n': 80, 'max_n': 120, 'min_p': 30, 'max_p': 60,
             'min_k': 50, 'max_k': 100, 'min_temp': 16, 'max_temp': 35, 'min_humidity': 50,
             'max_humidity': 80, 'min_ph': 5.8, 'max_ph': 7.0, 'min_rainfall': 60, 'max_rainfall': 180,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Sweet-tasting corn variety eaten as a vegetable'},
            
            {'name': 'Dent Corn', 'type': 'Cereal', 'min_n': 75, 'max_n': 110, 'min_p': 30, 'max_p': 55,
             'min_k': 45, 'max_k': 90, 'min_temp': 15, 'max_temp': 32, 'min_humidity': 45,
             'max_humidity': 75, 'min_ph': 5.8, 'max_ph': 7.0, 'min_rainfall': 50, 'max_rainfall': 160,
             'soil_type': ['loam', 'clay_loam'], 'description': 'Field corn primarily used for animal feed and industrial products'},
            
            # Additional cereals...
            {'name': 'Barley', 'type': 'Cereal', 'min_n': 40, 'max_n': 80, 'min_p': 15, 'max_p': 40,
             'min_k': 25, 'max_k': 60, 'min_temp': 8, 'max_temp': 25, 'min_humidity': 40,
             'max_humidity': 70, 'min_ph': 6.0, 'max_ph': 7.5, 'min_rainfall': 45, 'max_rainfall': 140,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Versatile cereal grain used for food, feed, and brewing'},
            
            {'name': 'Oats', 'type': 'Cereal', 'min_n': 45, 'max_n': 85, 'min_p': 20, 'max_p': 45,
             'min_k': 30, 'max_k': 65, 'min_temp': 10, 'max_temp': 24, 'min_humidity': 50,
             'max_humidity': 75, 'min_ph': 5.5, 'max_ph': 7.0, 'min_rainfall': 50, 'max_rainfall': 150,
             'soil_type': ['sandy_loam', 'clay_loam'], 'description': 'Nutritious cereal grain often consumed as oatmeal'},
            
            {'name': 'Rye', 'type': 'Cereal', 'min_n': 40, 'max_n': 75, 'min_p': 15, 'max_p': 40,
             'min_k': 25, 'max_k': 60, 'min_temp': 5, 'max_temp': 22, 'min_humidity': 45,
             'max_humidity': 75, 'min_ph': 5.0, 'max_ph': 7.0, 'min_rainfall': 40, 'max_rainfall': 130,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Hardy cereal that grows well in poor soils and cold climates'},
            
            {'name': 'Sorghum', 'type': 'Cereal', 'min_n': 50, 'max_n': 90, 'min_p': 20, 'max_p': 50,
             'min_k': 30, 'max_k': 70, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 30,
             'max_humidity': 70, 'min_ph': 5.5, 'max_ph': 7.5, 'min_rainfall': 40, 'max_rainfall': 120,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Drought-resistant cereal important in semi-arid regions'},
            
            {'name': 'Pearl Millet', 'type': 'Cereal', 'min_n': 40, 'max_n': 80, 'min_p': 15, 'max_p': 40,
             'min_k': 20, 'max_k': 60, 'min_temp': 18, 'max_temp': 35, 'min_humidity': 30,
             'max_humidity': 70, 'min_ph': 5.0, 'max_ph': 7.5, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy', 'sandy_loam'], 'description': 'Fast-growing West African grain, highly drought-resistant'},
            
            {'name': 'Finger Millet', 'type': 'Cereal', 'min_n': 45, 'max_n': 85, 'min_p': 20, 'max_p': 45,
             'min_k': 25, 'max_k': 65, 'min_temp': 15, 'max_temp': 30, 'min_humidity': 40,
             'max_humidity': 80, 'min_ph': 4.5, 'max_ph': 7.5, 'min_rainfall': 50, 'max_rainfall': 150,
             'soil_type': ['sandy_loam', 'clay_loam'], 'description': 'Nutrient-dense millet rich in calcium and iron'},
            
            {'name': 'Quinoa', 'type': 'Cereal', 'min_n': 50, 'max_n': 90, 'min_p': 25, 'max_p': 50,
             'min_k': 35, 'max_k': 70, 'min_temp': 5, 'max_temp': 30, 'min_humidity': 40,
             'max_humidity': 70, 'min_ph': 6.0, 'max_ph': 8.5, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Pseudo-cereal known for its high protein content and nutritional value'},
            
            {'name': 'Buckwheat', 'type': 'Cereal', 'min_n': 40, 'max_n': 75, 'min_p': 20, 'max_p': 45,
             'min_k': 25, 'max_k': 60, 'min_temp': 10, 'max_temp': 28, 'min_humidity': 40,
             'max_humidity': 75, 'min_ph': 5.0, 'max_ph': 7.0, 'min_rainfall': 45, 'max_rainfall': 130,
             'soil_type': ['sandy_loam', 'loam'], 'description': 'Fast-growing plant used as a cover crop and for its edible seeds'}
        ]
        
        # Add Fonio and Wild Rice to cereals list
        cereals.extend([
            # Fonio
            {'name': 'Fonio', 'type': 'Cereal', 'min_n': 40, 'max_n': 80, 'min_p': 15, 'max_p': 45,
             'min_k': 25, 'max_k': 60, 'min_temp': 20, 'max_temp': 35, 'min_humidity': 35,
             'max_humidity': 70, 'min_ph': 5.0, 'max_ph': 7.0, 'min_rainfall': 30, 'max_rainfall': 100,
             'soil_type': ['sandy', 'sandy_loam'], 'description': 'Fast-growing West African grain, highly drought-resistant'},
            
            # Wild Rice
            {'name': 'Wild Rice', 'type': 'Cereal', 'min_n': 60, 'max_n': 100, 'min_p': 30, 'max_p': 60,
             'min_k': 40, 'max_k': 80, 'min_temp': 15, 'max_temp': 28, 'min_humidity': 60,
             'max_humidity': 85, 'min_ph': 5.0, 'max_ph': 7.5, 'min_rainfall': 80, 'max_rainfall': 200,
             'soil_type': ['silty_loam', 'clay_loam'], 'description': 'Aquatic grass native to North America, high in protein'}
        ])
        
        # Combine all crops
        return vegetables + fruits + flowers + cereals
    
    def recommend_crop(self, n, p, k, temperature, humidity, ph, rainfall, soil_type, crop_type=None):
        # Initialize a list to store crops with their match scores
        scored_crops = []
        
        print(f"\n=== Starting crop recommendation with parameters ===")
        print(f"N: {n}, P: {p}, K: {k}, Temp: {temperature}, Humidity: {humidity}, pH: {ph}, Rainfall: {rainfall}, Soil: {soil_type}, Crop Type: {crop_type}")
        
        for crop in self.crops:
            # Skip if crop type doesn't match (if specified)
            if crop_type is not None and crop['type'].lower() != crop_type.lower():
                continue
                
            # Calculate a match score (higher is better)
            score = 0
            reasons = []
            
            # Check soil type match with flexible formatting
            def normalize_soil_type(s):
                return s.lower().replace(' ', '_').strip()
                
            input_soil_normalized = normalize_soil_type(soil_type)
            crop_soils_normalized = [normalize_soil_type(s) for s in crop['soil_type']]
            
            soil_matched = input_soil_normalized in crop_soils_normalized
            if not soil_matched:
                # Try to find a close match (e.g., 'silty' matches 'silty_loam')
                soil_matched = any(input_soil_normalized in s or s in input_soil_normalized 
                                for s in crop_soils_normalized)
                
            if not soil_matched:
                print(f"Skipping {crop['name']} - soil type mismatch (input: {input_soil_normalized}, available: {crop['soil_type']})")
                continue
            
            # Nutrient levels (N, P, K) - within range gets higher score
            if crop['min_n'] <= n <= crop['max_n']:
                score += 2
                reasons.append(f"N in range ({crop['min_n']}-{crop['max_n']})")
            elif crop['min_n'] * 0.8 <= n <= crop['max_n'] * 1.2:
                score += 1
                reasons.append(f"N slightly out of range ({crop['min_n']}-{crop['max_n']})")
                
            if crop['min_p'] <= p <= crop['max_p']:
                score += 2
                reasons.append(f"P in range ({crop['min_p']}-{crop['max_p']})")
            elif crop['min_p'] * 0.8 <= p <= crop['max_p'] * 1.2:
                score += 1
                reasons.append(f"P slightly out of range ({crop['min_p']}-{crop['max_p']})")
                
            if crop['min_k'] <= k <= crop['max_k']:
                score += 2
                reasons.append(f"K in range ({crop['min_k']}-{crop['max_k']})")
            elif crop['min_k'] * 0.8 <= k <= crop['max_k'] * 1.2:
                score += 1
                reasons.append(f"K slightly out of range ({crop['min_k']}-{crop['max_k']})")
            
            # Temperature - prioritize crops that can handle the current temperature
            if crop['min_temp'] <= temperature <= crop['max_temp']:
                score += 2
                reasons.append(f"Temp in range ({crop['min_temp']}-{crop['max_temp']}°C)")
            else:
                # If outside range, check how far out of range
                if temperature < crop['min_temp']:
                    temp_diff = crop['min_temp'] - temperature
                else:
                    temp_diff = temperature - crop['max_temp']
                # Reduce score based on how far out of range
                temp_penalty = min(2, temp_diff / 5)
                score -= temp_penalty
                reasons.append(f"Temp penalty: -{temp_penalty:.1f} (range: {crop['min_temp']}-{crop['max_temp']}°C, current: {temperature}°C)")
            
            # Humidity - less strict than other factors
            if crop['min_humidity'] <= humidity <= crop['max_humidity']:
                score += 1
                reasons.append(f"Humidity in range ({crop['min_humidity']}-{crop['max_humidity']}%)")
                
            # pH - important but allow some flexibility
            if crop['min_ph'] <= ph <= crop['max_ph']:
                score += 2
                reasons.append(f"pH in range ({crop['min_ph']}-{crop['max_ph']})")
            elif crop['min_ph'] * 0.9 <= ph <= crop['max_ph'] * 1.1:
                score += 1
                reasons.append(f"pH slightly out of range ({crop['min_ph']}-{crop['max_ph']})")
                
            # Rainfall - less critical if irrigation is available
            if crop['min_rainfall'] <= rainfall <= crop['max_rainfall']:
                score += 1
                reasons.append(f"Rainfall in range ({crop['min_rainfall']}-{crop['max_rainfall']}mm)")
            
            # Add crop with its score
            if score > 0:  # Only include crops with positive scores
                match_percentage = min(100, max(0, (score / 10) * 100))
                crop_data = {
                    'crop': crop,
                    'score': score,
                    'match_percentage': match_percentage,
                    'reasons': reasons
                }
                scored_crops.append(crop_data)
                
                print(f"\nMatched: {crop['name']} (Score: {score:.1f}, Match: {match_percentage:.0f}%)")
                for reason in reasons:
                    print(f"  - {reason}")
        
        # Sort by score (highest first)
        scored_crops.sort(key=lambda x: x['score'], reverse=True)
        
        if not scored_crops:
            print("\n=== No crops matched the criteria ===")
            return []
        
        # Return top 5 crops with match percentages
        result = [{
            'name': item['crop']['name'],
            'type': item['crop']['type'],
            'description': item['crop']['description'],
            'match_percentage': round(item['match_percentage']),
            'score': round(item['score'], 1)
        } for item in scored_crops[:5]]
        
        print("\n=== Top Recommendations ===")
        for i, item in enumerate(result, 1):
            print(f"{i}. {item['name']} ({item['type']}) - {item['match_percentage']}%")
            
        return result

# ===================== IRRIGATION GUIDANCE =====================
class IrrigationAdvisor:
    def get_irrigation_guidance(self, crop_type, temperature, humidity, soil_type):
        guidance = {
            'schedule': {},
            'amount': {},
            'methods': [],
            'best_times': [],
            'signs_of_overwatering': [],
            'signs_of_underwatering': [],
            'efficiency_tips': [],
            'additional_recommendations': []
        }
        
        # Base recommendations by crop type
        crop_guidance = {
            'Vegetable': {
                'frequency': 'Every 2-3 days',
                'amount': '1-1.5 inches per week',
                'depth': '6-12 inches',
                'methods': ['Drip irrigation', 'Soaker hoses'],
                'best_time': ['Early morning (4-8 AM)'],
                'sensitive_stages': ['Flowering', 'Fruit setting']
            },
            'Fruit': {
                'frequency': 'Every 5-7 days',
                'amount': '1-2 inches per week',
                'depth': '12-24 inches',
                'methods': ['Drip irrigation', 'Basin irrigation'],
                'best_time': ['Early morning', 'Late afternoon'],
                'sensitive_stages': ['Flowering', 'Fruit development']
            },
            'Cereal': {
                'frequency': 'Every 7-10 days',
                'amount': '1 inch per week',
                'depth': '6-12 inches',
                'methods': ['Flood irrigation', 'Sprinklers'],
                'best_time': ['Morning'],
                'sensitive_stages': ['Tillering', 'Grain filling']
            },
            'Flower': {
                'frequency': 'Every 3-5 days',
                'amount': '0.5-1 inch per week',
                'depth': '6-8 inches',
                'methods': ['Drip irrigation', 'Watering cans'],
                'best_time': ['Early morning'],
                'sensitive_stages': ['Bud formation', 'Bloom']
            }
        }
        
        # Apply base crop guidance
        if crop_type in crop_guidance:
            base = crop_guidance[crop_type]
            guidance.update({
                'schedule': {
                    'frequency': base['frequency'],
                    'recommended_times': base['best_time']
                },
                'amount': {
                    'weekly': base['amount'],
                    'depth': base['depth']
                },
                'methods': base['methods'],
                'sensitive_growth_stages': base['sensitive_stages']
            })
        
        # Initialize base water amount (in mm/week)
        base_water = {
            'Vegetable': 35,  # ~1.4 inches
            'Fruit': 50,      # ~2 inches
            'Cereal': 25,     # ~1 inch
            'Flower': 20      # ~0.8 inches
        }.get(crop_type, 30)  # Default to 30mm if crop type not found
        
        # Calculate temperature factor (0.8 to 1.5 range)
        temp_factor = min(1.5, max(0.8, 0.8 + (temperature - 15) * 0.02))
        
        # Calculate humidity factor (0.7 to 1.3 range)
        humidity_factor = 1.3 - (humidity / 200)  # 30% humidity = 1.15, 60% = 1.0, 90% = 0.85
        humidity_factor = max(0.7, min(1.3, humidity_factor))
        
        # Calculate adjusted water amount (liters per square meter per week)
        adjusted_water = base_water * temp_factor * humidity_factor
        
        # Convert to liters per acre per week (1mm = 10,000 liters per hectare = 4,047 liters per acre)
        liters_per_acre = adjusted_water * 4047 / 10
        
        # Calculate frequency based on temperature and humidity
        base_frequency = 7  # days
        frequency_days = max(2, min(14, round(base_frequency / (temp_factor * humidity_factor * 0.8))))
        
        # Update guidance with calculated values
        guidance['schedule'].update({
            'frequency': f'Every {frequency_days} days',
            'water_per_acre': f'{liters_per_acre:,.0f} - {liters_per_acre * 1.2:,.0f} liters per week',
            'water_per_sq_meter': f'{adjusted_water:.1f} - {adjusted_water * 1.2:.1f} mm per week',
            'recommended_times': ['Early morning (4-8 AM)']
        })
        
        # Add temperature and humidity notes
        temp_adjustments = []
        if temperature > 30:
            temp_adjustments.append(f'High temperature ({temperature}°C) increases water needs')
            guidance['efficiency_tips'].append('Use mulch to reduce soil temperature and moisture loss')
        elif temperature < 15:
            temp_adjustments.append(f'Low temperature ({temperature}°C) reduces water needs')
            
        if humidity < 40:
            temp_adjustments.append(f'Low humidity ({humidity}%) increases evaporation')
            guidance['efficiency_tips'].append('Consider using shade nets to reduce evaporation')
        elif humidity > 80:
            temp_adjustments.append(f'High humidity ({humidity}%) reduces water needs')
            guidance['efficiency_tips'].append('Water early to allow foliage to dry and prevent diseases')
            
        # Add soil type adjustments
        soil_adjustments = []
        if soil_type in ['sandy', 'sandy_loam']:
            soil_adjustments.append('Sandy soils: Water more frequently with smaller amounts')
            guidance['schedule']['frequency'] = f'Every {max(1, frequency_days - 2)}-{frequency_days} days'
            guidance['efficiency_tips'].append('Add organic matter to improve water retention in sandy soils')
            guidance['amount']['weekly'] = 'Split into multiple smaller applications'
        elif soil_type in ['clay', 'clay_loam']:
            soil_adjustments.append('Clay soils: Water less frequently but deeply')
            guidance['schedule']['frequency'] = f'Every {frequency_days}-{frequency_days + 3} days'
            guidance['efficiency_tips'].append('Aerate clay soils to improve water penetration')
            guidance['amount']['per_application'] = 'Apply slowly to prevent runoff'
            soil_adjustments.append('Clay soils hold water longer but absorb slowly')
            guidance['efficiency_tips'].append('Aerate clay soils to improve water penetration')
        
        # Signs to watch for
        guidance['signs_of_overwatering'] = [
            'Yellowing leaves',
            'Wilting despite wet soil',
            'Root rot',
            'Fungal growth on soil surface'
        ]
        
        guidance['signs_of_underwatering'] = [
            'Wilting during the hottest part of the day',
            'Dry, brittle leaves',
            'Slow growth',
            'Leaf scorch or browning at edges'
        ]
        
        # Additional efficiency tips
        guidance['efficiency_tips'].extend([
            'Water deeply and infrequently to encourage deep root growth',
            'Use a rain gauge to track natural precipitation',
            'Group plants with similar water needs together',
            'Regularly check soil moisture 2-3 inches below surface'
        ])
        
        # Add any adjustments to recommendations
        if temp_adjustments:
            guidance['additional_recommendations'].extend(temp_adjustments)
        if soil_adjustments:
            guidance['additional_recommendations'].extend(soil_adjustments)
        
        return guidance

# ===================== PESTICIDE GUIDANCE =====================
class PesticideAdvisor:
    def __init__(self):
        self.pesticides = self._load_pesticide_data()
    
    def _load_pesticide_data(self):
        # This would be loaded from a database or file in a real application
        return {
            # ========== CEREALS ==========
            'Rice': [
                {'name': 'Chlorpyrifos', 'type': 'Insecticide', 'target_pests': 'Stem borers, leaf folders',
                 'dosage': '2.5 ml/liter', 'safety_period': '15 days', 'precautions': 'Wear protective clothing'},
                {'name': 'Carbendazim', 'type': 'Fungicide', 'target_pests': 'Blast, Sheath blight',
                 'dosage': '1 g/liter', 'safety_period': '21 days', 'precautions': 'Avoid application during flowering'}
            ],
            'Wheat': [
                {'name': 'Tebuconazole', 'type': 'Fungicide', 'target_pests': 'Rust, Powdery mildew',
                 'dosage': '1 ml/liter', 'safety_period': '30 days', 'precautions': 'Apply at first sign of disease'},
                {'name': 'Imidacloprid', 'type': 'Insecticide', 'target_pests': 'Aphids, Termites',
                 'dosage': '0.5 ml/liter', 'safety_period': '45 days', 'precautions': 'Avoid application during pollination'}
            ],
            'Maize': [
                {'name': 'Lambda-cyhalothrin', 'type': 'Insecticide', 'target_pests': 'Stem borer, Armyworm',
                 'dosage': '1.5 ml/liter', 'safety_period': '14 days', 'precautions': 'Apply in evening'}
            ],
            'Barley': [
                {'name': 'Propiconazole', 'type': 'Fungicide', 'target_pests': 'Net blotch, Scald',
                 'dosage': '1 ml/liter', 'safety_period': '35 days', 'precautions': 'Use with sticker for better adhesion'}
            ],
            'Oats': [
                {'name': 'Azoxystrobin', 'type': 'Fungicide', 'target_pests': 'Crown rust, Leaf blight',
                 'dosage': '0.8 ml/liter', 'safety_period': '28 days', 'precautions': 'Rotate with other fungicides'}
            ],

            # ========== VEGETABLES ==========
            'Tomato': [
                {'name': 'Neem Oil', 'type': 'Organic', 'target_pests': 'Aphids, whiteflies',
                 'dosage': '5 ml/liter', 'safety_period': '1 day', 'precautions': 'Apply in evening hours'},
                {'name': 'Spinosad', 'type': 'Biological', 'target_pests': 'Fruit borers, Hornworms',
                 'dosage': '0.5 ml/liter', 'safety_period': '3 days', 'precautions': 'Toxic to bees'}
            ],
            'Potato': [
                {'name': 'Mancozeb', 'type': 'Fungicide', 'target_pests': 'Late blight, Early blight',
                 'dosage': '2 g/liter', 'safety_period': '7 days', 'precautions': 'Use with protective gear'}
            ],
            'Brinjal': [
                {'name': 'Diafenthiuron', 'type': 'Insecticide', 'target_pests': 'Fruit borer, Jassids',
                 'dosage': '0.5 g/liter', 'safety_period': '5 days', 'precautions': 'Avoid application in hot weather'}
            ],
            'Cabbage': [
                {'name': 'Bacillus thuringiensis', 'type': 'Biological', 'target_pests': 'Diamondback moth, Cabbage looper',
                 'dosage': '2 g/liter', 'safety_period': '0 days', 'precautions': 'Best applied in evening'}
            ],
            'Chili': [
                {'name': 'Acetamiprid', 'type': 'Insecticide', 'target_pests': 'Thrips, Aphids',
                 'dosage': '0.3 g/liter', 'safety_period': '7 days', 'precautions': 'Avoid spraying during flowering'}
            ],

            # ========== FRUITS ==========
            'Mango': [
                {'name': 'Carbaryl', 'type': 'Insecticide', 'target_pests': 'Fruit fly, Hopper',
                 'dosage': '2 g/liter', 'safety_period': '14 days', 'precautions': 'Avoid application during flowering'}
            ],
            'Banana': [
                {'name': 'Chlorothalonil', 'type': 'Fungicide', 'target_pests': 'Sigatoka leaf spot',
                 'dosage': '2 ml/liter', 'safety_period': '14 days', 'precautions': 'Use with sticker'}
            ],
            'Apple': [
                {'name': 'Hexythiazox', 'type': 'Miticide', 'target_pests': 'Mites',
                 'dosage': '0.5 ml/liter', 'safety_period': '21 days', 'precautions': 'Thorough coverage needed'}
            ],
            'Grapes': [
                {'name': 'Sulfur', 'type': 'Fungicide', 'target_pests': 'Powdery mildew',
                 'dosage': '3 g/liter', 'safety_period': '1 day', 'precautions': 'Avoid in temperatures above 30°C'}
            ],
            'Citrus': [
                {'name': 'Imidacloprid', 'type': 'Insecticide', 'target_pests': 'Citrus psyllid, Aphids',
                 'dosage': '0.5 ml/liter', 'safety_period': '21 days', 'precautions': 'Soil application recommended'}
            ],

            # ========== FLOWERS ==========
            'Rose': [
                {'name': 'Abamectin', 'type': 'Miticide', 'target_pests': 'Spider mites',
                 'dosage': '0.5 ml/liter', 'safety_period': '3 days', 'precautions': 'Rotate with other miticides'}
            ],
            'Marigold': [
                {'name': 'Neem Oil', 'type': 'Organic', 'target_pests': 'Aphids, Thrips',
                 'dosage': '5 ml/liter', 'safety_period': '0 days', 'precautions': 'Apply in evening'}
            ],
            'Jasmine': [
                {'name': 'Dimethoate', 'type': 'Insecticide', 'target_pests': 'Budworm, Thrips',
                 'dosage': '2 ml/liter', 'safety_period': '7 days', 'precautions': 'Avoid application during flowering'}
            ],
            'Chrysanthemum': [
                {'name': 'Deltamethrin', 'type': 'Insecticide', 'target_pests': 'Caterpillars, Aphids',
                 'dosage': '1 ml/liter', 'safety_period': '3 days', 'precautions': 'Toxic to fish and bees'}
            ],
            'Orchid': [
                {'name': 'Horticultural Oil', 'type': 'Organic', 'target_pests': 'Scale, Mealybugs',
                 'dosage': '10 ml/liter', 'safety_period': '0 days', 'precautions': 'Test on small area first'}
            ]
        }
    
    def get_pesticide_recommendation(self, crop_name, pest_type=None, severity='moderate'):
        # Normalize crop name to match the keys in self.pesticides
        crop_name = str(crop_name).strip()
        if not crop_name:
            return []
            
        crop_name_lower = crop_name.lower()
        matching_crops = [crop for crop in self.pesticides.keys() if crop.lower() == crop_name_lower]
        
        # If no exact match, try to find a partial match
        if not matching_crops:
            matching_crops = [crop for crop in self.pesticides.keys() if crop_name_lower in crop.lower()]
        
        # Get recommendations for matching crops
        recommendations = []
        for crop in (matching_crops if matching_crops else [crop_name]):
            if crop in self.pesticides:
                for rec in self.pesticides[crop]:
                    try:
                        # Create a copy to avoid modifying the original
                        rec_copy = rec.copy()
                        
                        # Map severity to the expected format if needed
                        severity_map = {
                            'mild': 'low',
                            'moderate': 'medium',
                            'severe': 'high'
                        }
                        mapped_severity = severity_map.get(str(severity).lower(), 'medium')
                        
                        # Add severity-based recommendations
                        if mapped_severity == 'high':
                            rec_copy['recommendation'] = f"Apply {rec['name']} immediately. {rec.get('dosage', 'Follow package instructions')}. Repeat after 7 days if needed."
                            rec_copy['urgency'] = 'high'
                        elif mapped_severity == 'medium':
                            rec_copy['recommendation'] = f"Apply {rec['name']} at first sign of pests. {rec.get('dosage', 'Follow package instructions')}."
                            rec_copy['urgency'] = 'medium'
                        else:  # low
                            rec_copy['recommendation'] = f"Monitor closely. Consider applying {rec['name']} if pest population increases."
                            rec_copy['urgency'] = 'low'
                        
                        # Only add if it matches the pest type (if specified)
                        if not pest_type or not str(pest_type).strip() or \
                           ('target_pests' in rec and str(pest_type).lower() in str(rec['target_pests']).lower()):
                            # Add crop name for reference
                            rec_copy['crop'] = crop
                            recommendations.append(rec_copy)
                    except Exception as e:
                        print(f"Error processing recommendation: {e}")
                        continue
        
        # If no specific recommendations, return general advice
        if not recommendations:
            return [{
                'name': 'General Advice',
                'type': 'Information',
                'target_pests': 'General',
                'recommendation': 'No specific pesticide recommendations found. Please consult with a local agricultural expert for advice on managing pests for this crop.',
                'urgency': 'low',
                'dosage': 'N/A',
                'safety_period': 'N/A',
                'precautions': 'N/A'
            }]
            
        return recommendations

# ===================== CROP PROFITABILITY =====================
class CropProfitabilityAdvisor:
    def __init__(self):
        pass
    
    def calculate_profitability(self, crop_name, area, seed_cost, input_cost, 
                              labour_irrigation_cost, machinery_transport_cost,
                              yield_per_acre, market_price):
        """
        Calculate crop profitability based on input parameters
        
        Args:
            crop_name (str): Name of the crop
            area (float): Cultivation area in acres
            seed_cost (float): Cost of seeds per acre
            input_cost (float): Combined cost of fertilizer, compost, and pesticide per acre
            labour_irrigation_cost (float): Combined labour wages and irrigation charges per acre
            machinery_transport_cost (float): Tractor, harvesting, and transport cost per acre
            yield_per_acre (float): Total production per acre in quintals
            market_price (float): Selling price per quintal
            
        Returns:
            dict: Dictionary containing all calculated values
        """
        try:
            # Convert inputs to float
            area = float(area)
            seed_cost = float(seed_cost)
            input_cost = float(input_cost)
            labour_irrigation_cost = float(labour_irrigation_cost)
            machinery_transport_cost = float(machinery_transport_cost)
            yield_per_acre = float(yield_per_acre)
            market_price = float(market_price)
            
            # Calculate total cost of cultivation per acre
            cost_per_acre = seed_cost + input_cost + labour_irrigation_cost + machinery_transport_cost
            
            # Calculate total cost for the given area
            total_cost = cost_per_acre * area
            
            # Calculate gross income per acre
            gross_income_per_acre = yield_per_acre * market_price
            
            # Calculate total gross income for the given area
            total_gross_income = gross_income_per_acre * area
            
            # Calculate net profit per acre
            net_profit_per_acre = gross_income_per_acre - cost_per_acre
            
            # Calculate total net profit for the given area
            total_net_profit = net_profit_per_acre * area
            
            # Calculate profit percentage
            profit_percentage = (net_profit_per_acre / cost_per_acre) * 100 if cost_per_acre > 0 else 0
            
            # Calculate breakeven yield (minimum yield needed to cover costs)
            breakeven_yield = cost_per_acre / market_price if market_price > 0 else 0
            
            # Prepare the result
            result = {
                'status': 'success',
                'crop_name': crop_name,
                'area': area,
                'cost_per_acre': round(cost_per_acre, 2),
                'total_cost': round(total_cost, 2),
                'gross_income_per_acre': round(gross_income_per_acre, 2),
                'total_gross_income': round(total_gross_income, 2),
                'net_profit_per_acre': round(net_profit_per_acre, 2),
                'total_net_profit': round(total_net_profit, 2),
                'profit_percentage': round(profit_percentage, 2),
                'breakeven_yield': round(breakeven_yield, 2),
                'yield_per_acre': yield_per_acre,
                'market_price': market_price
            }
            
            return result
            
        except Exception as e:
            return {
                'status': 'error',
                'message': f'Error calculating profitability: {str(e)}'
            }

# Initialize the advisors
crop_advisor = CropRecommender()
irrigation_advisor = IrrigationAdvisor()
pesticide_advisor = PesticideAdvisor()
profitability_advisor = CropProfitabilityAdvisor()

# ===================== PESTICIDE INFORMATION =====================
class PesticideInfo:
    def __init__(self):
        self.pesticides = self._load_pesticide_info()

    def _load_pesticide_info(self):
        return {
            'chlorpyrifos': {
                'name': 'Chlorpyrifos',
                'category': 'Insecticide',
                'formulation': '20% EC',
                'price_range': '250–700',
                'unit_pack': 'per L',
                'effect_target': 'Termite control, general pests',
                'source': 'agribegri.com',
                'shopping_link': 'https://agribegri.com/products/buy-chlorpyrifos-20-online--termite-control-online--agristore.php?srsltid=AfmBOooUX6ZaGsIrjYwswreHQYk3MfqC8mkT9qTZY2Kj9z2ELaHQd4aV&utm_source=chatgpt.com'
            },
            'carbendazim': {
                'name': 'Carbendazim',
                'category': 'Fungicide',
                'formulation': '50% WP',
                'price_range': '300–700',
                'unit_pack': '500 g–1 kg pack',
                'effect_target': 'Fungal diseases',
                'source': 'KCPMC AgriStore',
                'shopping_link': 'https://kcpmc.store/products/zen-50-fungicide-carbendazim-50?utm_source=chatgpt.com'
            },
            'tebuconazole': {
                'name': 'Tebuconazole',
                'category': 'Fungicide',
                'formulation': '25% EC / 5% SC',
                'price_range': '700–2,500',
                'unit_pack': 'per L',
                'effect_target': 'Fungal diseases',
                'source': 'TradeIndia',
                'shopping_link': 'https://www.tradeindia.com/manufacturers/tebuconazole.html?utm_source=chatgpt.com'
            },
            'imidacloprid': {
                'name': 'Imidacloprid',
                'category': 'Insecticide',
                'formulation': '30–70% formulations',
                'price_range': '200–1,800',
                'unit_pack': '100 ml – 1 L',
                'effect_target': 'Aphids, whiteflies, leafhoppers',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/imidacloprid-30-5-sc-imida-pesticide?srsltid=AfmBOopkun9wdtYdshiC-iSeXhA2M5NBnCY0ReZaEhAvfx4bO_m59u4Z&utm_source=chatgpt.com'
            },
            'lambda-cyhalothrin': {
                'name': 'Lambda-cyhalothrin',
                'category': 'Insecticide',
                'formulation': '4.9–5% EC',
                'price_range': '400–900',
                'unit_pack': 'per L',
                'effect_target': 'Caterpillars, aphids, bollworms',
                'source': 'FarmMate.in',
                'shopping_link': 'https://farmmate.in/products/lambda-cyhalothrin-4-9-cs-insecticide?srsltid=AfmBOop5XRofWpFgzfpXhgMlhzplxZ9dYAsOQU_dbbCZqz-0NQLqn-zh&utm_source=chatgpt.com'
            },
            'propiconazole': {
                'name': 'Propiconazole',
                'category': 'Fungicide',
                'formulation': '25% EC',
                'price_range': '199–1,200',
                'unit_pack': 'per L',
                'effect_target': 'Fungal leaf diseases',
                'source': 'bighaat.com',
                'shopping_link': 'https://www.bighaat.com/products/tilt-fungicide?srsltid=AfmBOor-iR2ujReXF66sYyQMTidCbPlgX61xdZfYDdtxFMslwUkabu-N&utm_source=chatgpt.com'
            },
            'azoxystrobin': {
                'name': 'Azoxystrobin',
                'category': 'Fungicide',
                'formulation': '23% SC',
                'price_range': '800–2,400',
                'unit_pack': 'per L',
                'effect_target': 'Fungal leaf diseases',
                'source': 'FarmMate.in',
                'shopping_link': 'https://farmmate.in/products/azoxystrobin-23-sc-fungicide?srsltid=AfmBOooA6-l07kh7ls1tpu5UVs_l_YdAaCuzoCViLs850IP1IK4ZBEAc&utm_source=chatgpt.com'
            },
            'neem oil': {
                'name': 'Neem Oil',
                'category': 'Bio-pesticide',
                'formulation': 'Cold-pressed Oil',
                'price_range': '300–800',
                'unit_pack': 'per L',
                'effect_target': 'Sap-sucking insects, fungal diseases',
                'source': 'The Affordable Organic Store',
                'shopping_link': 'https://theaffordableorganicstore.com/products/neem-oil-30ml-taos?srsltid=AfmBOoovKd-TTkVIzfL1oCPw2GP63nEcvvGkSCYSE_XLP88vfqrXOUTp&utm_source=chatgpt.com'
            },
            'spinosad': {
                'name': 'Spinosad',
                'category': 'Insecticide',
                'formulation': '45–48% SC',
                'price_range': '1,100–1,900',
                'unit_pack': 'per L / 50 ml',
                'effect_target': 'Caterpillars, leaf miners',
                'source': 'TradeIndia',
                'shopping_link': 'https://www.tradeindia.com/products/spinosad-48-sc-c2431209.html?utm_source=chatgpt.com'
            },
            'mancozeb': {
                'name': 'Mancozeb',
                'category': 'Fungicide',
                'formulation': '75% WP',
                'price_range': '300–480',
                'unit_pack': 'per kg',
                'effect_target': 'Fungal diseases',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/k-zeb-mancozeb-75-wp-fungicide?srsltid=AfmBOopVKXOWfWbefxwYdzp-8u7ksrIQRdLdjFXERvjSa-7LnxbIe_6q&utm_source=chatgpt.com'
            },
            'diafenthiuron': {
                'name': 'Diafenthiuron',
                'category': 'Insecticide',
                'formulation': '50% WP',
                'price_range': '300–1,100',
                'unit_pack': '100–250 g pack',
                'effect_target': 'Whiteflies, sap-sucking pests',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/katyayani-diafenthiuron-50-wp-insecticide?srsltid=AfmBOoo34q0fsIZFZUWpk5ON6Ygm3aN8MX1aJW-GSnO8GMb63p_77rg8&utm_source=chatgpt.com'
            },
            'bacillus thuringiensis': {
                'name': 'Bacillus thuringiensis (Bt)',
                'category': 'Bio-pesticide',
                'formulation': 'Bt formulations',
                'price_range': '350–1,200',
                'unit_pack': '1–2 L or 1 kg',
                'effect_target': 'Caterpillars, larvae',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/bacillus-thuringiensis-bt-bio-larvicide-insecticide?srsltid=AfmBOoo5ZMA0fT3RaT3ZWoYwv0V5k4h9i-KBne0SzICttFyXJV20yLGg&utm_source=chatgpt.com'
            },
            'acetamiprid': {
                'name': 'Acetamiprid',
                'category': 'Insecticide',
                'formulation': '20% SP',
                'price_range': '150–600',
                'unit_pack': '250 g–1 kg pack',
                'effect_target': 'Aphids, whiteflies',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/k-acepro-acetamiprid-20-sp-insecticide?srsltid=AfmBOorYMdEHlyWOoAjc5ojCdzie22CjOoBR3c0e180dudyQinConeLj&utm_source=chatgpt.com'
            },
            'carbaryl': {
                'name': 'Carbaryl',
                'category': 'Insecticide',
                'formulation': 'Technical / Sevin',
                'price_range': '100–600',
                'unit_pack': 'per kg / pack',
                'effect_target': 'Beetles, caterpillars',
                'source': 'TradeIndia',
                'shopping_link': 'https://www.tradeindia.com/products/carbaryl-c3474431.html?utm_source=chatgpt.com'
            },
            'chlorothalonil': {
                'name': 'Chlorothalonil',
                'category': 'Fungicide',
                'formulation': '75% WP',
                'price_range': '300–2,000',
                'unit_pack': '250 g–1 kg',
                'effect_target': 'Fungal leaf spots',
                'source': 'agroshopy.com',
                'shopping_link': 'https://agroshopy.com/index.php?product_id=330&route=product%2Fproduct&srsltid=AfmBOopSPgWXO3XIsz8ZMSOL-jB3a63a3Ii8UTCkMt9AZLi-Toy4Y9Yt&utm_source=chatgpt.com'
            },
            'hexythiazox': {
                'name': 'Hexythiazox',
                'category': 'Insecticide',
                'formulation': '5.45% EC',
                'price_range': '350–1,200',
                'unit_pack': '250 ml–1 L',
                'effect_target': 'Mites, leafhoppers',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/katyayani-k-mite-hexythiazox-5-45-ec-insecticide?srsltid=AfmBOoq3XlEmOYrap-lv25FdhhNekXZYVkRgyq9AMx55MCxN_wN4tWxL&utm_source=chatgpt.com'
            },
            'sulfur': {
                'name': 'Sulfur',
                'category': 'Fungicide',
                'formulation': 'Powder / Agricultural',
                'price_range': '300–1,200',
                'unit_pack': 'per kg / 10 kg',
                'effect_target': 'Powdery mildew, fungal control',
                'source': 'TradeIndia',
                'shopping_link': 'https://www.tradeindia.com/manufacturers/agricultural-sulphur.html?utm_source=chatgpt.com'
            },
            'abamectin': {
                'name': 'Abamectin',
                'category': 'Insecticide',
                'formulation': '1.9% EC',
                'price_range': '350–1,200',
                'unit_pack': '100 ml–1 L',
                'effect_target': 'Caterpillars, mites',
                'source': 'TradeIndia',
                'shopping_link': 'https://www.tradeindia.com/manufacturers/abamectin.html?utm_source=chatgpt.com'
            },
            'dimethoate': {
                'name': 'Dimethoate',
                'category': 'Insecticide',
                'formulation': '30% EC',
                'price_range': '250–600',
                'unit_pack': '250 ml–1 L',
                'effect_target': 'Aphids, whiteflies, leaf miners',
                'source': 'Cultree India',
                'shopping_link': 'https://cultree.in/products/tata-rallis-tafgor-dimethoate-30-ec-insecticide?srsltid=AfmBOopQUBlKJcrac_FxK-ixwjm9URIMpkgUd1VA_CAuq-JeXExelcvd&utm_source=chatgpt.com'
            },
            'deltamethrin': {
                'name': 'Deltamethrin',
                'category': 'Insecticide',
                'formulation': '2.8–10% EC / 100 EC',
                'price_range': '400–2,300',
                'unit_pack': '100 ml–1 L',
                'effect_target': 'Termites, caterpillars, aphids',
                'source': 'Katyayani Krishi Direct',
                'shopping_link': 'https://katyayanikrishidirect.com/products/deltamethrin-2-8-ec-del-28-insecticide?srsltid=AfmBOorH9jHNGkPI7rAMEMlWRMU0zSzE1jHOn9bOMmgNxXqjtQC9zQEX&utm_source=chatgpt.com'
            },
            'horticultural oil': {
                'name': 'Horticultural Oil',
                'category': 'Bio-pesticide',
                'formulation': 'Mineral/Plant-based',
                'price_range': '200–800',
                'unit_pack': '250 ml–1 L',
                'effect_target': 'Soft-bodied insects, fungal issues',
                'source': 'Amazon',
                'shopping_link': 'https://www.amazon.in/horticultural-oil/s?k=horticultural+oil&utm_source=chatgpt.com'
            }
        }

    def search_pesticide(self, query):
        """
        Search for pesticides by name (partial match)
        """
        query_lower = query.lower().strip()
        results = []

        for pesticide_name, pesticide_data in self.pesticides.items():
            if query_lower in pesticide_name.lower():
                results.append(pesticide_data)

        return results

# Initialize pesticide info after class definition
pesticide_info = PesticideInfo()

# ===================== ROUTES =====================
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/crop-recommendation', methods=['GET', 'POST'])
def crop_recommendation():
    if request.method == 'POST':
        try:
            n = float(request.form['nitrogen'])
            p = float(request.form['phosphorus'])
            k = float(request.form['potassium'])
            temperature = float(request.form['temperature'])
            humidity = float(request.form['humidity'])
            ph = float(request.form['ph'])
            rainfall = float(request.form['rainfall'])
            soil_type = request.form['soil_type']
            crop_type = request.form.get('crop_type')  # Optional
            
            recommendations = crop_advisor.recommend_crop(
                n, p, k, temperature, humidity, ph, rainfall, soil_type, crop_type)
            
            return render_template('crop_recommendation.html', 
                                 recommendations=recommendations,
                                 form_data=request.form)
        
        except Exception as e:
            return render_template('crop_recommendation.html', 
                                 error=str(e),
                                 form_data=request.form)
    
    return render_template('crop_recommendation.html')

@app.route('/irrigation-guidance', methods=['GET', 'POST'])
def irrigation_guidance():
    if request.method == 'POST':
        try:
            crop_type = request.form['crop_type']
            temperature = float(request.form['temperature'])
            humidity = float(request.form['humidity'])
            soil_type = request.form['soil_type']
            
            guidance = irrigation_advisor.get_irrigation_guidance(
                crop_type, temperature, humidity, soil_type)
            
            return render_template('irrigation_guidance.html',
                                 guidance=guidance,
                                 form_data=request.form)
        
        except Exception as e:
            return render_template('irrigation_guidance.html',
                                 error=str(e),
                                 form_data=request.form)
    
    return render_template('irrigation_guidance.html')

@app.route('/pesticide-suggestion', methods=['GET', 'POST'])
def pesticide_suggestion():
    if request.method == 'POST':
        try:
            crop_name = request.form['crop_name']
            pest_type = request.form.get('pest_type')
            severity = request.form.get('severity', 'medium')
            
            recommendations = pesticide_advisor.get_pesticide_recommendation(
                crop_name, pest_type, severity)
            
            return render_template('pesticide_suggestion.html',
                                 recommendations=recommendations,
                                 form_data=request.form)
        
        except Exception as e:
            return render_template('pesticide_suggestion.html',
                                 error=str(e),
                                 form_data=request.form)
    
    return render_template('pesticide_suggestion.html')

@app.route('/crop-profitability', methods=['GET'])
def crop_profitability():
    return render_template('crop_profitability.html')

@app.route('/about-us', methods=['GET'])
def about_us():
    return render_template('about_us.html')

@app.route('/government-schemes', methods=['GET', 'POST'])
def government_schemes():
    # Government schemes data
    schemes_data = [
        {
            'name': 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
            'objective': 'Provides ₹6,000 annually to small and marginal farmers.',
            'eligibility': 'Small and marginal farmers owning ≤ 2 hectares',
            'benefits': '₹6,000/year, paid in 3 installments',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://pmkisan.gov.in/',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Financial Support'
        },
        {
            'name': 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
            'objective': 'Offers crop insurance against natural calamities, pests, and diseases.',
            'eligibility': 'All farmers with insurable crops',
            'benefits': 'Coverage for crop loss',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://pmfby.gov.in/',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Insurance'
        },
        {
            'name': 'Kisan Credit Card (KCC)',
            'objective': 'Facilitates short-term credit for farmers.',
            'eligibility': 'All farmers',
            'benefits': 'Credit up to ₹3 lakh (varies by bank)',
            'agency': 'NABARD / Banks',
            'source': 'https://www.nabard.org/content1.aspx?catid=23&id=23&mid=530',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Financial Support'
        },
        {
            'name': 'Soil Health Card Scheme',
            'objective': 'Provides soil health reports for balanced fertilization.',
            'eligibility': 'All farmers',
            'benefits': 'Soil test and nutrient recommendation',
            'agency': 'Department of Agriculture',
            'source': 'https://soilhealth.dac.gov.in/',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Agricultural Technology'
        },
        {
            'name': 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)',
            'objective': 'Enhances irrigation coverage and improves water use efficiency.',
            'eligibility': 'All farmers',
            'benefits': 'Irrigation facilities and subsidies',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://pmksy.gov.in/',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Irrigation / Infrastructure'
        },
        {
            'name': 'Rashtriya Krishi Vikas Yojana (RKVY)',
            'objective': 'Provides financial assistance to states for agricultural development.',
            'eligibility': 'State-level implementation',
            'benefits': 'Funding for agri-projects',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.indiansugar.com/PDFS/GOVERNMENT_SCHEMES_FOR_AGRICULTURE__Revised-26.12.2019.pdf',
            'crop': 'All crops',
            'region': 'Pan-India / State-level',
            'type': 'Infrastructure / Development'
        },
        {
            'name': 'Sub-Mission on Agricultural Mechanization (SMAM)',
            'objective': 'Subsidies for agricultural machinery to promote mechanization.',
            'eligibility': 'Farmers purchasing eligible machinery',
            'benefits': 'Subsidy up to 50% of machinery cost',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://agriwelfare.gov.in/en/Major',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Mechanization'
        },
        {
            'name': 'Pradhan Mantri Kisan Maan-Dhan Yojana (PMKMY)',
            'objective': 'Provides pension of ₹3,000/month to small and marginal farmers aged 60+.',
            'eligibility': 'Small and marginal farmers',
            'benefits': '₹3,000/month pension',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2002012',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Pension / Social Security'
        },
        {
            'name': 'Mission for Aatmanirbharta in Pulses',
            'objective': 'Enhance pulse production through improved productivity and value chain.',
            'eligibility': 'Farmers growing pulses',
            'benefits': 'Support for seeds, inputs, and technology',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2177772',
            'crop': 'Pulses',
            'region': 'Pan-India',
            'type': 'Production / Crop Productivity'
        },
        {
            'name': 'PM Dhan Dhaanya Krishi Yojana',
            'objective': 'Focuses on crop diversification, sustainable practices, and improved irrigation.',
            'eligibility': 'Farmers in selected districts',
            'benefits': 'Technical & financial support',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2177772',
            'crop': 'Select crops',
            'region': 'Selected districts',
            'type': 'Diversification / Sustainability'
        },
        {
            'name': 'PM Kisan Sampada Yojana',
            'objective': 'Promote food processing industries to reduce wastage and increase income.',
            'eligibility': 'Entrepreneurs & farmer groups',
            'benefits': 'Financial assistance for processing units',
            'agency': 'Ministry of Food Processing Industries',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Food Processing / Value Addition'
        },
        {
            'name': 'National Mission on High Yielding Seeds & Cotton',
            'objective': 'Enhance seed quality and cotton productivity.',
            'eligibility': 'Farmers growing cotton',
            'benefits': 'Quality seeds & input support',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Cotton, Seeds',
            'region': 'Pan-India',
            'type': 'Seed & Crop Productivity'
        },
        {
            'name': 'Mission for Vegetables and Fruits',
            'objective': 'Increase production and productivity of vegetables and fruits.',
            'eligibility': 'Farmers growing vegetables and fruits',
            'benefits': 'Technical support & inputs',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Vegetables, Fruits',
            'region': 'Pan-India',
            'type': 'Production / Horticulture'
        },
        {
            'name': 'National Food Security Mission (NFSM)',
            'objective': 'Increase production of rice, wheat, pulses, and coarse cereals.',
            'eligibility': 'Farmers growing these crops',
            'benefits': 'Seeds, technology, and input support',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Rice, Wheat, Pulses, Cereals',
            'region': 'Pan-India',
            'type': 'Crop Productivity'
        },
        {
            'name': 'National Mission for Sustainable Agriculture (NMSA)',
            'objective': 'Promote sustainable agriculture and enhance soil health.',
            'eligibility': 'All farmers',
            'benefits': 'Support for climate-resilient practices',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Sustainability / Technology'
        },
        {
            'name': 'National Mission on Oilseeds and Oil Palm (NMOOP)',
            'objective': 'Increase production of oilseeds and oil palm.',
            'eligibility': 'Farmers growing oilseeds',
            'benefits': 'Subsidy for seeds & technology',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Oilseeds, Oil Palm',
            'region': 'Pan-India',
            'type': 'Production / Crop Productivity'
        },
        {
            'name': 'National Livestock Mission (NLM)',
            'objective': 'Development and management of livestock.',
            'eligibility': 'Livestock farmers',
            'benefits': 'Financial and technical support',
            'agency': 'Ministry of Fisheries, Animal Husbandry & Dairying',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Livestock',
            'region': 'Pan-India',
            'type': 'Livestock / Animal Husbandry'
        },
        {
            'name': 'National Fisheries Development Board (NFDB)',
            'objective': 'Promote sustainable development of fisheries.',
            'eligibility': 'Fishermen & aquaculture farmers',
            'benefits': 'Financial & technical assistance',
            'agency': 'Ministry of Fisheries',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Fisheries',
            'region': 'Pan-India',
            'type': 'Fisheries / Aquaculture'
        },
        {
            'name': 'PM Ujjwala Yojana (PMUY)',
            'objective': 'Provides LPG connections to women from BPL households.',
            'eligibility': 'BPL households',
            'benefits': 'Free or subsidized LPG connection',
            'agency': 'Ministry of Petroleum & Natural Gas',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'N/A',
            'region': 'Pan-India',
            'type': 'Social Welfare / Energy'
        },
        {
            'name': 'PM Awas Yojana (PMAY)',
            'objective': 'Provide affordable housing to rural poor.',
            'eligibility': 'Eligible rural poor',
            'benefits': 'Subsidy on house construction',
            'agency': 'Ministry of Housing & Urban Affairs',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'N/A',
            'region': 'Pan-India',
            'type': 'Social Welfare'
        },
        {
            'name': 'MGNREGA',
            'objective': 'Provides employment to rural households for unskilled manual work.',
            'eligibility': 'Rural households',
            'benefits': 'Minimum 100 days of wage employment',
            'agency': 'Ministry of Rural Development',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'N/A',
            'region': 'Pan-India',
            'type': 'Employment / Rural Development'
        },
        {
            'name': 'National Rural Livelihood Mission (NRLM)',
            'objective': 'Promote self-employment and organization of rural poor.',
            'eligibility': 'Rural poor',
            'benefits': 'Support for SHGs & skill training',
            'agency': 'Ministry of Rural Development',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'N/A',
            'region': 'Pan-India',
            'type': 'Employment / Livelihood'
        },
        {
            'name': 'NABARD',
            'objective': 'Provides credit and facilities for agriculture and rural development.',
            'eligibility': 'Farmers & rural entrepreneurs',
            'benefits': 'Loans, refinance, technical support',
            'agency': 'NABARD',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Financial / Credit'
        },
        {
            'name': 'Agriculture Infrastructure Fund (AIF)',
            'objective': 'Debt financing for post-harvest infrastructure and community farming assets.',
            'eligibility': 'Farmers & farmer groups',
            'benefits': 'Loans & subsidies',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Infrastructure / Finance'
        },
        {
            'name': 'PMGSY',
            'objective': 'Provide all-weather road connectivity to rural habitations.',
            'eligibility': 'Rural areas',
            'benefits': 'Road construction & maintenance',
            'agency': 'Ministry of Rural Development',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'N/A',
            'region': 'Pan-India',
            'type': 'Infrastructure'
        },
        {
            'name': 'Digital Agriculture Mission',
            'objective': 'Promote digital technologies in agriculture.',
            'eligibility': 'All farmers',
            'benefits': 'Access to apps, advisory, and tech support',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Technology / Digital Agriculture'
        },
        {
            'name': 'eNAM',
            'objective': 'Unified national market for agricultural commodities.',
            'eligibility': 'Farmers / Traders',
            'benefits': 'Online trading & pricing benefits',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Market / Trade'
        },
        {
            'name': 'PM-KUSUM',
            'objective': 'Solar energy solutions for farmers.',
            'eligibility': 'Farmers with agricultural land',
            'benefits': 'Subsidy for solar pumps and plants',
            'agency': 'Ministry of New and Renewable Energy',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Renewable Energy / Agriculture'
        },
        {
            'name': 'National Crop Insurance Programme (NCIP)',
            'objective': 'Provides insurance coverage for crop loss.',
            'eligibility': 'All farmers with insurable crops',
            'benefits': 'Crop insurance coverage',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'All crops',
            'region': 'Pan-India',
            'type': 'Insurance'
        },
        {
            'name': 'National Horticulture Mission (NHM)',
            'objective': 'Promote holistic growth of horticulture sector.',
            'eligibility': 'Horticulture farmers',
            'benefits': 'Financial & technical support',
            'agency': 'Ministry of Agriculture & Farmers Welfare',
            'source': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1946816',
            'crop': 'Fruits, Vegetables, Flowers',
            'region': 'Pan-India',
            'type': 'Horticulture / Production'
        }
    ]

    if request.method == 'POST':
        # Get filter values
        filter_type = request.form.get('scheme_type', '')

        # Filter schemes based on selected filters
        filtered_schemes = []
        for scheme in schemes_data:
            match = True

            if filter_type and filter_type.lower() not in scheme['type'].lower():
                match = False

            if match:
                filtered_schemes.append(scheme)

        return render_template('government_schemes.html',
                             schemes=filtered_schemes,
                             filter_type=filter_type,
                             show_all=len(filtered_schemes) == len(schemes_data))

    # GET request - show all schemes
    return render_template('government_schemes.html',
                         schemes=schemes_data,
                         show_all=True)

@app.route('/pesticide-information', methods=['GET', 'POST'])
def pesticide_information():
    if request.method == 'POST':
        pesticide_name = request.form.get('pesticide_name', '').strip()

        if not pesticide_name:
            return render_template('pesticide_information.html',
                                 error='Please enter a pesticide name',
                                 pesticides=pesticide_info.pesticides.keys())
        
        # Search for the pesticide
        results = pesticide_info.search_pesticide(pesticide_name)
        
        if not results:
            return render_template('pesticide_information.html',
                                 error=f'No pesticides found matching "{pesticide_name}"',
                                 pesticides=pesticide_info.pesticides.keys())
        
        return render_template('pesticide_information.html',
                             results=results,
                             search_query=pesticide_name,
                             pesticides=pesticide_info.pesticides.keys())
    
    # GET request - show all pesticides
    return render_template('pesticide_information.html',
                         pesticides=pesticide_info.pesticides.keys())
@app.route('/disease-detection')
def disease_detection():
    """Render the disease detection page."""
    return render_template('disease_detection.html', year=datetime.now().year)


@app.route('/api/detect-disease', methods=['POST'])
@cross_origin()
def detect_disease():
    """
    Handle disease detection requests.

    Flow:
    - Receive uploaded image (multipart/form-data, field name: 'image')
    - Convert to base64
    - Call Kindwise crop.health API:
        URL: https://crop.kindwise.com/api/v1/identification
        Header: Api-Key: <your_key>
        JSON body: { "images": ["<base64>"] }
    - Parse response:
        Use top disease suggestion: result.disease.suggestions[0]
        Return: disease_name, scientific_name, confidence
    """
    logger.info("\n=== New Disease Detection Request ===")

    try:
        # 1. Validate file in request
        if 'image' not in request.files:
            logger.error("No image part in the request")
            return jsonify({
                'success': False,
                'error': 'No image provided'
            }), 400

        file = request.files['image']

        if file.filename == '':
            logger.error("No selected file")
            return jsonify({
                'success': False,
                'error': 'No selected file'
            }), 400

        # 2. Check file size (max 5MB)
        file.seek(0, os.SEEK_END)
        file_length = file.tell()
        file.seek(0)

        if file_length > 5 * 1024 * 1024:  # 5MB
            logger.error(f"File too large: {file_length} bytes")
            return jsonify({
                'success': False,
                'error': 'File too large. Maximum size is 5MB.'
            }), 413

        # 3. Read and encode image to base64
        image_data = file.read()

        try:
            base64_image = base64.b64encode(image_data).decode('utf-8')
        except Exception as e:
            logger.error(f"Error encoding image: {str(e)}")
            return jsonify({
                'success': False,
                'error': 'Error processing image'
            }), 400

        # 4. Prepare Kindwise request
        headers = {
            'Api-Key': KINDWISE_API_KEY,
            'Accept': 'application/json'
        }

        payload = {
            "images": [base64_image]   # exactly as per Kindwise docs
        }

        logger.info("Sending request to Kindwise crop.health API...")

        try:
            response = requests.post(
                KINDWISE_API_URL,  # https://crop.kindwise.com/api/v1/identification
                headers=headers,
                json=payload,
                timeout=30
            )

            logger.info(f"Kindwise API response status: {response.status_code}")
            # This will raise HTTPError for 4xx / 5xx from Kindwise
            response.raise_for_status()

            result = response.json()
            logger.info("Successfully parsed Kindwise API response")

            # 5. Extract top disease suggestion
            disease_suggestions = (
                result.get('result', {})
                      .get('disease', {})
                      .get('suggestions', [])
            )

            if not disease_suggestions:
                logger.warning("No disease suggestions returned from Kindwise")
                return jsonify({
                    'success': False,
                    'error': 'No disease detected. Please upload a clear image of a plant or crop.'
                })

            # Get the top suggestion
            top_suggestion = disease_suggestions[0]
            confidence = top_suggestion.get('probability', 0)
            disease_name = top_suggestion.get('name', 'Unknown')
            scientific_name = top_suggestion.get('scientific_name', '')

            # Set a confidence threshold (30%)
            MIN_CONFIDENCE_THRESHOLD = 0.3

            if confidence < MIN_CONFIDENCE_THRESHOLD:
                logger.warning(f"Low confidence detection: {disease_name} ({confidence*100:.1f}%)")
                return jsonify({
                    'success': False,
                    'error': 'Unable to identify plant disease. Please upload a clearer image of a plant or crop.',
                    'debug': {
                        'detected_with_low_confidence': disease_name,
                        'confidence': f"{confidence*100:.1f}%"
                    }
                })

            logger.info(f"Top disease: {disease_name} (Confidence: {confidence*100:.1f}%)")

            return jsonify({
                'success': True,
                'disease_name': disease_name,
                'scientific_name': scientific_name,
                'confidence': confidence,
                'details': top_suggestion.get('details', {})
            })

        except requests.exceptions.RequestException as e:
            # This catches HTTPError (4xx/5xx) + network errors
            status = getattr(e.response, 'status_code', 500)
            body_text = None
            if hasattr(e, 'response') and e.response is not None:
                try:
                    body_text = e.response.text
                except Exception:
                    body_text = None

            logger.error(
                f"Error calling Kindwise API: {str(e)}; "
                f"status={status}, body={body_text[:500] if body_text else 'N/A'}"
            )

            return jsonify({
                'success': False,
                'error': 'Error connecting to the disease detection service. '
                         'Please try again later.',
                'details': str(e)
            }), 500

    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error in detect_disease: {str(e)}\n{error_trace}")

        return jsonify({
            'success': False,
            'error': 'An unexpected error occurred. Please try again.',
            'details': str(e)
        }), 500


# API endpoints for AJAX calls

@app.route('/api/irrigation-guidance', methods=['POST'])
@cross_origin()
def api_irrigation_guidance():
    data = request.get_json()
    if not data:
        return jsonify({
            'status': 'error',
            'message': 'No data provided in request'
        }), 400
    
    try:
        # Helper function to safely parse float with default
        def parse_float(value, default=0.0):
            try:
                return float(value) if value is not None and str(value).strip() else default
            except (ValueError, TypeError):
                return default
        
        # Parse inputs with validation
        crop_type = data.get('crop', '').strip()
        if not crop_type:
            return jsonify({
                'status': 'error',
                'message': 'Crop type is required'
            }), 400
            
        temperature = parse_float(data.get('temperature'), 25)
        humidity = parse_float(data.get('humidity'), 70)
        soil_type = data.get('soil_moisture', 'loam').strip()
        
        # Validate soil type
        valid_soil_types = ['clay', 'loam', 'sandy', 'silty']
        if soil_type.lower() not in valid_soil_types:
            soil_type = 'loam'  # Default to loam if invalid
        
        # Get irrigation guidance
        guidance = irrigation_advisor.get_irrigation_guidance(
            crop_type, temperature, humidity, soil_type
        )
        
        # Ensure we have guidance
        if not guidance:
            return jsonify({
                'status': 'error',
                'message': 'Could not generate irrigation guidance for the given parameters'
            }), 404
        
        # Return successful response
        return jsonify({
            'status': 'success',
            'guidance': guidance
        })
        
    except Exception as e:
        app.logger.error(f"Error in irrigation guidance: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'An error occurred while processing your request. Please try again.'
        }), 500

@app.route('/api/pesticide-suggestion', methods=['POST'])
@cross_origin()
def api_pesticide_recommendation():
        
    data = request.get_json()
    try:
        crop_name = data.get('crop')
        if not crop_name:
            return jsonify({
                'status': 'error',
                'message': 'Crop name is required'
            }), 400
            
        pest_type = data.get('pest_type')
        severity = data.get('severity', 'moderate')
        
        # Get recommendations
        recommendations = pesticide_advisor.get_pesticide_recommendation(
            crop_name, pest_type, severity
        )
        
        # Format the response for the frontend
        formatted_recommendations = []
        for rec in recommendations:
            formatted_rec = {
                'name': rec.get('name', 'Unknown Pesticide'),
                'type': rec.get('type', 'Unknown Type'),
                'target_pests': rec.get('target_pests', 'Various pests'),
                'dosage': rec.get('dosage', 'Follow package instructions'),
                'safety_period': rec.get('safety_period', 'Check label'),
                'precautions': rec.get('precautions', 'Follow all safety instructions'),
                'recommendation': rec.get('recommendation', ''),
                'urgency': rec.get('urgency', 'medium')
            }
            formatted_recommendations.append(formatted_rec)
        
        # If no specific recommendations, provide some general ones
        if not formatted_recommendations:
            formatted_recommendations = [{
                'name': 'General Advice',
                'type': 'Information',
                'target_pests': 'General',
                'recommendation': 'No specific pesticide recommendations found. Please consult with a local agricultural expert for advice on managing pests for this crop.',
                'urgency': 'low'
            }]
        
        return jsonify({
            'status': 'success',
            'crop': crop_name,
            'pest_type': pest_type,
            'severity': severity,
            'recommended_pesticides': formatted_recommendations
        })
        
    except Exception as e:
        app.logger.error(f"Error in pesticide recommendation: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'An error occurred while processing your request. Please try again later.'
        }), 500

@app.route('/api/recommend-crop', methods=['POST', 'OPTIONS'])
@cross_origin()
def api_crop_recommendation():
    if request.method == 'OPTIONS':
        # Handle preflight request
        response = make_response()
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response
        
    data = request.get_json()
    if not data:
        return jsonify({
            'status': 'error',
            'message': 'No data provided in request'
        }), 400
    
    try:
        # Helper function to safely parse float with default
        def parse_float(value, default=0.0):
            try:
                return float(value) if value is not None and str(value).strip() else default
            except (ValueError, TypeError):
                return default
        
        # Parse all numeric inputs with defaults
        n = parse_float(data.get('nitrogen'), 0)
        p = parse_float(data.get('phosphorus'), 0)
        k = parse_float(data.get('potassium'), 0)
        temperature = parse_float(data.get('temperature'), 25)
        humidity = parse_float(data.get('humidity'), 70)
        ph = parse_float(data.get('ph'), 7.0)
        rainfall = parse_float(data.get('rainfall'), 100)
        
        # Get string inputs with defaults
        soil_type = data.get('soil_type', 'loam')
        crop_type = data.get('crop_type')
        
        # Validate required fields
        if not soil_type:
            return jsonify({
                'status': 'error',
                'message': 'Soil type is required'
            }), 400
        
        # Get recommendations
        recommendations = crop_advisor.recommend_crop(
            n, p, k, temperature, humidity, ph, rainfall, soil_type, crop_type
        )
        
        # Ensure we have recommendations
        if not recommendations:
            return jsonify({
                'status': 'error',
                'message': 'No crop recommendations found for the given parameters',
                'recommendations': []
            }), 200
        
        # Return successful response with recommendations
        return jsonify({
            'status': 'success',
            'recommendations': recommendations
        })
        
    except Exception as e:
        app.logger.error(f"Error in crop recommendation: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'An error occurred while processing your request. Please try again.'
        }), 500

@app.route('/api/crop-profitability', methods=['POST'])
@cross_origin()
def api_crop_profitability():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'status': 'error',
                'message': 'No data provided in request'
            }), 400
        
        # Extract and validate inputs
        crop_name = data.get('crop_name', '').strip()
        area = data.get('area', 0)
        seed_cost = data.get('seed_cost', 0)
        input_cost = data.get('input_cost', 0)
        labour_irrigation_cost = data.get('labour_irrigation_cost', 0)
        machinery_transport_cost = data.get('machinery_transport_cost', 0)
        yield_per_acre = data.get('yield_per_acre', 0)
        market_price = data.get('market_price', 0)
        
        # Validate required fields
        if not all([crop_name, area, seed_cost, input_cost, labour_irrigation_cost, 
                   machinery_transport_cost, yield_per_acre, market_price]):
            return jsonify({
                'status': 'error',
                'message': 'All fields are required'
            }), 400
        
        # Validate numeric fields
        try:
            area = float(area)
            seed_cost = float(seed_cost)
            input_cost = float(input_cost)
            labour_irrigation_cost = float(labour_irrigation_cost)
            machinery_transport_cost = float(machinery_transport_cost)
            yield_per_acre = float(yield_per_acre)
            market_price = float(market_price)
            
            if any(x < 0 for x in [area, seed_cost, input_cost, labour_irrigation_cost, 
                                  machinery_transport_cost, yield_per_acre, market_price]):
                return jsonify({
                    'status': 'error',
                    'message': 'All values must be non-negative numbers'
                }), 400
                
        except (ValueError, TypeError):
            return jsonify({
                'status': 'error',
                'message': 'Invalid input values. Please enter valid numbers.'
            }), 400
        
        # Calculate profitability
        result = profitability_advisor.calculate_profitability(
            crop_name=crop_name,
            area=area,
            seed_cost=seed_cost,
            input_cost=input_cost,
            labour_irrigation_cost=labour_irrigation_cost,
            machinery_transport_cost=machinery_transport_cost,
            yield_per_acre=yield_per_acre,
            market_price=market_price
        )
        
        # Add market price URL
        result['market_price_url'] = 'https://agmarknet.gov.in/home'
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f"Error in crop profitability: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'An error occurred while processing your request. Please try again.'
        }), 500

if __name__ == '__main__':
    app.run(debug=True)