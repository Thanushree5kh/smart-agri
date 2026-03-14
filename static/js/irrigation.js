// Form validation and submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('irrigationForm');
    if (!form) return;

    // Enable Bootstrap form validation
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }
        
        const resultDiv = document.getElementById('irrigationResult');
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        
        try {
            // Disable button and show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
            
            // Show loading message
            resultDiv.innerHTML = `
                <div class="alert alert-info">
                    <div class="d-flex align-items-center">
                        <div class="spinner-border text-primary me-2" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <div>Analyzing your crop and weather data to provide optimal irrigation guidance...</div>
                    </div>
                </div>`;
            
            // Prepare form data
            const cropType = document.getElementById('cropTypeIrrigation').value;
            const temperature = parseFloat(document.getElementById('temperatureIrrigation').value) || 25;
            const humidity = parseFloat(document.getElementById('humidityIrrigation').value) || 70;
            const soilMoisture = document.getElementById('soilTypeIrrigation').value || 'loam';
            
            // Prepare request data
            const requestData = {
                crop: cropType,
                temperature: temperature,
                humidity: humidity,
                soil_moisture: soilMoisture
            };
            
            console.log('Sending request to /api/irrigation-guidance with data:', requestData);
            
            // Make API request using relative URL
            console.log('Sending request to /api/irrigation-guidance with data:', requestData);
            const response = await fetch('/api/irrigation-guidance', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify(requestData)
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', errorData);
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            // Handle successful response
            const data = await response.json();
            console.log('Irrigation API Response:', data);
            
            if (data.status === 'success' && data.guidance) {
                const guidance = data.guidance;
                
                // Format the result
                let resultHtml = `
                    <div class="card border-info">
                        <div class="card-header bg-info text-white">
                            <h4 class="mb-0"><i class="fas fa-tint me-2"></i> Irrigation Guidance</h4>
                        </div>
                        <div class="card-body">
                            <div class="row mb-4">
                                <div class="col-md-6">
                                    <div class="card h-100">
                                        <div class="card-body">
                                            <h5 class="card-title text-primary"><i class="fas fa-calendar-alt me-2"></i>Watering Schedule</h5>
                                            <ul class="list-unstyled">
                                                <li class="mb-2">
                                                    <strong>Frequency:</strong> 
                                                    <span class="float-end">${guidance.schedule.frequency || 'Not specified'}</span>
                                                </li>
                                                <li class="mb-2">
                                                    <strong>Water per Acre:</strong>
                                                    <span class="float-end">${guidance.schedule.water_per_acre || 
                                                      (cropType === 'vegetable' ? '20,000 - 30,000 liters' : 
                                                      cropType === 'fruit' ? '25,000 - 40,000 liters' : 
                                                      cropType === 'cereal' ? '15,000 - 25,000 liters' : 
                                                      '10,000 - 20,000 liters')} per week</span>
                                                </li>
                                                <li class="mb-2">
                                                    <strong>Water per m²:</strong>
                                                    <span class="float-end">${guidance.schedule.water_per_sq_meter || 'Varies'} per week</span>
                                                </li>
                                                <li class="mb-2">
                                                    <strong>Recommended Time:</strong>
                                                    <span class="float-end">${guidance.schedule.recommended_times ? guidance.schedule.recommended_times.join(', ') : 'Early morning'}</span>
                                                </li>
                                                <li class="mb-2">
                                                    <strong>Duration:</strong>
                                                    <span class="float-end">${soilMoisture === 'sandy' ? 'Shorter, more frequent sessions' : 
                                                      soilMoisture === 'clay' ? 'Longer, less frequent sessions' : 
                                                      'Moderate duration sessions'}</span>
                                                </li>
                                                ${guidance.schedule.recommended_times ? `
                                                    <li class="mb-2">
                                                        <strong>Best Times:</strong>
                                                        <ul class="list-unstyled ps-3 mt-1">
                                                            ${guidance.schedule.recommended_times.map(time => `<li>• ${time}</li>`).join('')}
                                                        </ul>
                                                    </li>
                                                ` : ''}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="card h-100">
                                        <div class="card-body">
                                            <h5 class="card-title text-primary"><i class="fas fa-info-circle me-2"></i>Current Conditions</h5>
                                            <ul class="list-unstyled">
                                                <li class="mb-2"><strong>Temperature:</strong> <span class="float-end">${temperature}°C</span></li>
                                                <li class="mb-2"><strong>Humidity:</strong> <span class="float-end">${humidity}%</span></li>
                                                <li class="mb-2"><strong>Soil Type:</strong> <span class="float-end">${soilMoisture.charAt(0).toUpperCase() + soilMoisture.slice(1)}</span></li>
                                                <li class="mb-2"><strong>Crop Type:</strong> <span class="float-end">${cropType.charAt(0).toUpperCase() + cropType.slice(1)}</span></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="alert alert-info">
                                <h6><i class="fas fa-tint me-2"></i>Water Management Tips</h6>
                                <ul class="mb-0">
                                    ${soilMoisture === 'clay' ? 
                                        '<li>• Clay soil: Water slowly to prevent runoff, allow water to penetrate deeply</li>' : 
                                        soilMoisture === 'sandy' ? 
                                        '<li>• Sandy soil: Water more frequently with less water to prevent wastage</li>' : 
                                        '<li>• Loam soil: Maintain consistent moisture, water when top 1-2 inches are dry</li>'}
                                    ${temperature > 30 ? 
                                        '<li>• High temperatures: Water early morning to reduce evaporation losses</li>' : 
                                        temperature < 15 ? 
                                        '<li>• Cool temperatures: Water mid-morning to allow foliage to dry</li>' : 
                                        ''}
                                    <li>• Use drip irrigation for water efficiency (up to 90% efficiency)</li>
                                    <li>• Install soil moisture sensors for precise irrigation timing</li>
                                </ul>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="card mb-4">
                                        <div class="card-body">
                                            <h5 class="card-title text-primary"><i class="fas fa-exclamation-triangle text-warning me-2"></i>Signs of Overwatering</h5>
                                            <ul class="mb-0">
                                                ${guidance.signs_of_overwatering.map(sign => `<li>${sign}</li>`).join('')}
                                            </ul>
                                        </div>
                                    </div>
                                    
                                    <div class="card">
                                        <div class="card-body">
                                            <h5 class="card-title text-primary"><i class="fas fa-tint-slash text-info me-2"></i>Signs of Underwatering</h5>
                                            <ul class="mb-0">
                                                ${guidance.signs_of_underwatering.map(sign => `<li>${sign}</li>`).join('')}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="col-md-6">
                                    <div class="card h-100">
                                        <div class="card-body">
                                            <h5 class="card-title text-primary"><i class="fas fa-lightbulb text-warning me-2"></i>Efficiency Tips</h5>
                                            <ul class="mb-0">
                                                ${guidance.efficiency_tips.map(tip => `<li>${tip}</li>`).join('')}
                                            </ul>
                                            
                                            ${guidance.additional_recommendations && guidance.additional_recommendations.length > 0 ? `
                                                <h6 class="mt-4 text-muted">Additional Notes:</h6>
                                                <ul class="mb-0">
                                                    ${guidance.additional_recommendations.map(note => `<li>${note}</li>`).join('')}
                                                </ul>
                                            ` : ''}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            ${guidance.sensitive_growth_stages && guidance.sensitive_growth_stages.length > 0 ? `
                                <div class="alert alert-warning mt-4">
                                    <h6><i class="fas fa-exclamation-circle me-2"></i>Important Growth Stages</h6>
                                    <p class="mb-0">Pay special attention to irrigation during these critical growth stages: 
                                        ${guidance.sensitive_growth_stages.join(', ')}</p>
                                </div>
                            ` : ''}
                            
                            <div class="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                                <button class="btn btn-outline-secondary me-md-2" onclick="window.location.reload()">
                                    <i class="fas fa-redo me-1"></i> Start Over
                                </button>
                                <button class="btn btn-info text-white" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">
                                    <i class="fas fa-arrow-up me-1"></i> Back to Top
                                </button>
                            </div>
                        </div>
                    </div>`;
                
                resultDiv.innerHTML = resultHtml;
                
                // Scroll to results
                resultDiv.scrollIntoView({ behavior: 'smooth' });
            } else {
                throw new Error(data.message || 'Failed to get recommendations');
            }
            
        } catch (error) {
            console.error('Error:', error);
            resultDiv.innerHTML = `
                <div class="alert alert-danger">
                    <div class="d-flex align-items-center">
                        <i class="fas fa-exclamation-triangle fa-2x me-3"></i>
                        <div>
                            <h5 class="alert-heading">Something went wrong</h5>
                            <p class="mb-0">${error.message || 'An unexpected error occurred. Please try again later.'}</p>
                        </div>
                    </div>
                </div>`;
        } finally {
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    }, false);
    
    // Add input validation
    const numberInputs = form.querySelectorAll('input[type="number"]');
    numberInputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.checkValidity()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            } else {
                this.classList.remove('is-valid');
                this.classList.add('is-invalid');
            }
        });
    });
    
    // Add validation for select elements
    const selectInputs = form.querySelectorAll('select[required]');
    selectInputs.forEach(select => {
        select.addEventListener('change', function() {
            if (this.checkValidity()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            } else {
                this.classList.remove('is-valid');
                this.classList.add('is-invalid');
            }
        });
    });
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});
