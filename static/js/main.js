// DOM Elements
const cropForm = document.getElementById('cropForm');
const irrigationForm = document.getElementById('irrigationForm');
const pesticideForm = document.getElementById('pesticideForm');

// API Base URL - Use relative path to avoid CORS issues
const API_BASE_URL = '/api';

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Crop Recommendation Form Submission
if (cropForm) {
    cropForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const resultDiv = document.getElementById('cropResult');
        resultDiv.innerHTML = '<div class="text-center"><div class="spinner-border text-success" role="status"><span class="visually-hidden">Loading...</span></div></div>';
        
        try {
            // Get form values with defaults for optional fields
            const getValue = (id) => {
                const el = document.getElementById(id);
                return el && el.value !== '' ? el.value : null;
            };

            const formData = {
                N: getValue('N'),
                P: getValue('P'),
                K: getValue('K'),
                ph: getValue('ph'),
                soil_type: getValue('soilTypeCrop'),
                temperature: document.getElementById('temperature').value,
                humidity: document.getElementById('humidity').value,
                rainfall: getValue('rainfall')
            };
            
            // Validate required fields
            if (!formData.temperature || !formData.humidity) {
                throw new Error('Temperature and humidity are required fields');
            }
            
            // Convert numeric fields to numbers
            const numericFields = ['N', 'P', 'K', 'ph', 'temperature', 'humidity', 'rainfall'];
            numericFields.forEach(field => {
                if (formData[field] !== null) {
                    formData[field] = parseFloat(formData[field]);
                    if (isNaN(formData[field])) {
                        formData[field] = null;
                    }
                }
            });
            
            // Prepare the request data in the expected format
            const requestData = {
                nitrogen: parseFloat(formData.N) || 0,
                phosphorus: parseFloat(formData.P) || 0,
                potassium: parseFloat(formData.K) || 0,
                temperature: parseFloat(formData.temperature) || 25,
                humidity: parseFloat(formData.humidity) || 70,
                ph: parseFloat(formData.ph) || 6.5,
                rainfall: parseFloat(formData.rainfall) || 100,
                soil_type: formData.soil_type || 'loam'
            };
            
            console.log('Sending crop recommendation request:', requestData);
            
            const response = await fetch(`${API_BASE_URL}/recommend-crop`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(requestData)
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || 'Failed to get crop recommendation');
            }
            
            const data = await response.json();
            console.log('Crop recommendation response:', data);
            
            if (data.status === 'success' && data.recommendations && data.recommendations.length > 0) {
                const topCrop = data.recommendations[0];
                let additionalInfo = '';
                
                if (formData.soil_type) {
                    additionalInfo += `<p>Soil Type: <strong>${formData.soil_type.charAt(0).toUpperCase() + formData.soil_type.slice(1)}</strong></p>`;
                }
                if (formData.rainfall) {
                    additionalInfo += `<p>Rainfall: <strong>${formData.rainfall} mm</strong></p>`;
                }
                
                resultDiv.innerHTML = `
                    <div class="alert alert-success fade-in">
                        <h5 class="alert-heading">🌱 Recommended Crop</h5>
                        <p class="display-6">${topCrop.name || 'No specific recommendation'}</p>
                        <div class="mt-3">
                            <p>Based on the following conditions:</p>
                            <p>Temperature: <strong>${formData.temperature}°C</strong>, 
                               Humidity: <strong>${formData.humidity}%</strong></p>
                            ${additionalInfo}
                        </div>
                        <hr>
                        <p class="mb-0 small text-muted">
                            <i class="fas fa-info-circle"></i> 
                            ${formData.N === null || formData.P === null || formData.K === null || formData.ph === null 
                                ? 'Recommendation based on limited soil data. For more accurate results, please provide complete soil parameters.' 
                                : 'Recommendation based on complete soil analysis.'}
                        </p>
                    </div>
                `;
            } else {
                throw new Error(data.message || 'Failed to get crop recommendation');
            }
        } catch (error) {
            resultDiv.innerHTML = `
                <div class="alert alert-danger fade-in">
                    <h5 class="alert-heading">❌ Error</h5>
                    <p>${error.message || 'An error occurred while processing your request. Please try again.'}</p>
                </div>
            `;
        }
    });
}

// Irrigation Guidance Form Submission
if (irrigationForm) {
    irrigationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const resultDiv = document.getElementById('irrigationResult');
        resultDiv.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';
        
        try {
            const formData = {
                crop: document.getElementById('cropType').value,
                temperature: parseFloat(document.getElementById('irrigationTemperature').value) || 25,
                humidity: parseFloat(document.getElementById('irrigationHumidity').value) || 60,
                soil_moisture: document.getElementById('soilMoisture').value || 'moderate'
            };
            
            const response = await fetch(`${API_BASE_URL}/irrigation-guidance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    crop: formData.crop,
                    temperature: formData.temperature,
                    humidity: formData.humidity,
                    soil_moisture: formData.soil_moisture
                })
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || 'Failed to get irrigation guidance');
            }
            
            const data = await response.json();
            console.log('Irrigation guidance response:', data);
            
            if (data.status === 'success' && data.guidance) {
                // Format the guidance object into HTML
                const guidance = data.guidance;
                const cropType = guidance.crop || formData.crop || 'the selected crop';
                
                // Safely access guidance properties with fallbacks
                const recommendation = guidance.recommendation || 'No specific recommendation available';
                const frequency = guidance.frequency || 'As needed';
                const duration = guidance.duration || 'Until soil is moist';
                const notes = guidance.notes || '';
                const irrigationFreq = guidance.irrigation_frequency || '2-3 times per week';
                const detailedRec = guidance.detailed_recommendations || 'Monitor soil moisture and adjust as needed.';
                
                resultDiv.innerHTML = `
                    <div class="alert alert-info fade-in">
                        <h5 class="alert-heading">💧 Irrigation Guidance for ${cropType}</h5>
                        <p>${recommendation}</p>
                        <div class="row mt-3">
                            <div class="col-md-6">
                                <div class="card mb-3">
                                    <div class="card-body">
                                        <h6><i class="fas fa-tint"></i> Watering Details</h6>
                                        <p><strong>Frequency:</strong> ${frequency}</p>
                                        <p><strong>Duration:</strong> ${duration}</p>
                                        <p><strong>Schedule:</strong> ${irrigationFreq}</p>
                                        ${notes ? `<p class="mt-2"><em>${notes}</em></p>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="mt-3">
                            <h6>Detailed Recommendations:</h6>
                            <p>${detailedRec}</p>
                        </div>
                        <hr>
                        <p class="mb-0 small text-muted">Note: These are general recommendations. Always monitor soil moisture and adjust based on actual field conditions.</p>
                    </div>`;
            } else {
                throw new Error(data.message || 'Failed to get irrigation guidance');
            }
        } catch (error) {
            resultDiv.innerHTML = `
                <div class="alert alert-danger fade-in">
                    <h5 class="alert-heading">❌ Error</h5>
                    <p>${error.message || 'An error occurred while processing your request. Please try again.'}</p>
                </div>
            `;
        }
    });
}

// Pesticide Suggestion Form Submission
if (pesticideForm) {
    pesticideForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const resultDiv = document.getElementById('pesticideResult');
        resultDiv.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';
        
        try {
            const formData = {
                crop: document.getElementById('pestCropType').value,
                soil_type: document.getElementById('soilType').value,
                pest_type: document.getElementById('pestType').value || '',
                disease: document.getElementById('disease').value || ''
            };
            
            const response = await fetch(`${API_BASE_URL}/pesticide-suggestion`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (data.status === 'success' && data.recommended_pesticides) {
                // Format the recommendations with icons and better structure
                const recommendations = data.recommended_pesticides.map(pesticide => {
                    // Handle both string and object formats
                    let name, description = '';
                    if (typeof pesticide === 'string') {
                        const parts = pesticide.split(' - ');
                        name = parts[0];
                        description = parts.slice(1).join(' - ') || 'General purpose pesticide';
                    } else if (typeof pesticide === 'object') {
                        name = pesticide.name || 'Unknown Pesticide';
                        description = pesticide.description || pesticide.recommendation || 'General purpose pesticide';
                    }
                    
                    return `
                        <div class="card mb-2">
                            <div class="card-body py-2">
                                <div class="d-flex align-items-center">
                                    <i class="fas fa-spray-can text-warning me-3" style="font-size: 1.5rem;"></i>
                                    <div>
                                        <h6 class="mb-1">${name}</h6>
                                        <p class="mb-0 small text-muted">${description}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
                
                // Format safety guidelines
                const safetyGuidelines = [
                    'Wear protective clothing and mask',
                    'Follow recommended dosage',
                    'Keep away from children and food',
                    'Wash hands after use'
                ].map(guideline => `
                    <div class="d-flex align-items-center mb-2">
                        <i class="fas fa-check-circle text-success me-2"></i>
                        <span>${guideline}</span>
                    </div>
                `).join('');
                
                resultDiv.innerHTML = `
                    <div class="alert alert-warning fade-in">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="alert-heading mb-0">
                                <i class="fas fa-bug me-2"></i> Pesticide Recommendations for ${data.crop}
                            </h5>
                            <span class="badge bg-${data.soil_type === 'loam' ? 'success' : 'info'} text-capitalize">
                                ${data.soil_type} soil
                            </span>
                        </div>
                        
                        <div class="alert alert-light">
                            <i class="fas fa-info-circle text-primary me-2"></i>
                            ${data.soil_preparation}
                        </div>
                        
                        <h6 class="mt-4 mb-3"><i class="fas fa-list-check me-2"></i>Recommended Pesticides:</h6>
                        <div class="mb-4">
                            ${recommendations}
                        </div>
                        
                        <div class="row mt-4">
                            <div class="col-md-6">
                                <h6><i class="fas fa-shield-alt me-2"></i>Safety Guidelines:</h6>
                                <div class="bg-light p-3 rounded">
                                    ${safetyGuidelines}
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="alert alert-danger">
                                    <h6><i class="fas fa-exclamation-triangle me-2"></i>Important Notes:</h6>
                                    <ul class="mb-0">
                                        <li>Read and follow all label instructions</li>
                                        <li>Do not apply during strong winds</li>
                                        <li>Keep away from water bodies</li>
                                        <li>Store in original container</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        
                        <hr>
                        <p class="mb-0 small text-muted">
                            <i class="fas fa-lightbulb me-1"></i> 
                            For best results, consult with your local agricultural extension officer for specific 
                            recommendations based on your exact conditions and local regulations.
                        </p>
                    </div>
                `;
            } else {
                throw new Error(data.message || 'Failed to get pesticide suggestions');
            }
        } catch (error) {
            resultDiv.innerHTML = `
                <div class="alert alert-danger fade-in">
                    <h5 class="alert-heading">❌ Error</h5>
                    <p>${error.message || 'An error occurred while processing your request. Please try again.'}</p>
                </div>
            `;
        }
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 20,
                behavior: 'smooth'
            });
        }
    });
});

// Form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('is-invalid');
        } else {
            input.classList.remove('is-invalid');
        }
    });
    
    return isValid;
}

// Add input validation
['input', 'change'].forEach(event => {
    document.addEventListener(event, (e) => {
        if (e.target.matches('input[required], select[required]')) {
            if (e.target.value.trim()) {
                e.target.classList.remove('is-invalid');
            } else {
                e.target.classList.add('is-invalid');
            }
        }
    }, true);
});
