// Form validation and submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('cropForm');
    if (!form) return;

    // Enable Bootstrap form validation
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }
        
        const resultDiv = document.getElementById('cropResult');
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
                        <div>Analyzing your soil and weather data to find the best crops for your farm...</div>
                    </div>
                </div>`;
            
            // Prepare form data - only include values that are provided
            const formData = {
                soil_type: document.getElementById('soilTypeCrop').value, // Required field
                temperature: document.getElementById('temperature').value,
                humidity: document.getElementById('humidity').value
            };
            
            // Add optional fields if they have values
            const optionalFields = ['N', 'P', 'K', 'ph', 'rainfall'];
            optionalFields.forEach(field => {
                const value = document.getElementById(field).value.trim();
                if (value !== '') {
                    formData[field] = field === 'ph' ? parseFloat(value) : parseInt(value, 10);
                }
            });

            // Log the request being sent
            console.log('Sending request to API with data:', formData);
            
            // Prepare data in the format expected by the backend
            const requestData = {
                nitrogen: formData.N || 0,
                phosphorus: formData.P || 0,
                potassium: formData.K || 0,
                temperature: parseFloat(formData.temperature) || 25,
                humidity: parseFloat(formData.humidity) || 70,
                ph: formData.ph || 6.5,
                rainfall: formData.rainfall || 100,
                soil_type: formData.soil_type || 'loam'
            };
            
            // Make API request using relative URL
            console.log('Sending request to /api/recommend-crop with data:', requestData);
            const response = await fetch('/api/recommend-crop', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(requestData)
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', errorData);
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            const responseData = await response.json();
            console.log('API Response:', responseData);
            
            if (responseData.status === 'success' && responseData.recommendations && responseData.recommendations.length > 0) {
                const recommendations = responseData.recommendations;
                
                // Format the result with all recommendations
                let resultHtml = `
                    <div class="card border-success">
                        <div class="card-header bg-success text-white">
                            <h4 class="mb-0"><i class="fas fa-check-circle me-2"></i> Recommended Crops</h4>
                        </div>
                        <div class="card-body">
                            <div class="row">`;
                
                // Add each recommendation as a card
                recommendations.forEach((crop, index) => {
                    const badgeClass = index === 0 ? 'bg-success' : 'bg-secondary';
                    const borderClass = index === 0 ? 'border-success' : 'border-secondary';
                    
                    resultHtml += `
                        <div class="col-md-4 mb-4">
                            <div class="card h-100 ${borderClass}">
                                <div class="card-header ${badgeClass} text-white d-flex justify-content-between align-items-center">
                                    <span>${index === 0 ? 'Best Match' : 'Alternative ' + index}</span>
                                    <span class="badge ${index === 0 ? 'bg-light text-success' : 'bg-light text-secondary'} p-2">Score: ${crop.score ? crop.score.toFixed(1) : 'N/A'}</span>
                                </div>
                                <div class="card-body">
                                    <div class="text-center mb-3">
                                        <h3 class="mb-1 ${index === 0 ? 'text-success' : 'text-secondary'}">${crop.name}</h3>
                                        <div class="text-muted mb-2">${crop.type || 'Crop'}</div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <h6 class="border-bottom pb-2 mb-2"><i class="fas fa-info-circle me-2"></i>Details</h6>
                                        <ul class="list-unstyled">
                                            ${crop.description ? `<li class="mb-1"><i class="fas fa-align-left me-2 text-muted"></i>${crop.description}</li>` : ''}
                                            ${crop.growth_period ? `<li class="mb-1"><i class="fas fa-calendar-alt me-2 text-muted"></i>${crop.growth_period}</li>` : ''}
                                            ${crop.water_requirements ? `<li class="mb-1"><i class="fas fa-tint me-2 text-muted"></i>${crop.water_requirements}</li>` : ''}
                                            ${crop.soil_type ? `<li class="mb-1"><i class="fas fa-mountain me-2 text-muted"></i>${Array.isArray(crop.soil_type) ? crop.soil_type.join(', ') : crop.soil_type}</li>` : ''}
                                        </ul>
                                    </div>
                                </div>
                                <div class="card-footer bg-transparent">
                                    <button class="btn btn-sm ${index === 0 ? 'btn-success' : 'btn-outline-secondary'} w-100" 
                                            onclick="window.scrollTo({top: 0, behavior: 'smooth'});
                                                     document.getElementById('cropType').value = '${crop.type || ''}'; 
                                                     document.getElementById('soilTypeCrop').value = '${Array.isArray(crop.soil_type) ? crop.soil_type[0] : (crop.soil_type || '')}';">
                                        <i class="fas fa-arrow-up me-1"></i> Use These Parameters
                                    </button>
                                </div>
                            </div>
                        </div>`;
                });
                
                // Close the row and add action buttons
                resultHtml += `
                            </div>
                            <div class="row mt-4">
                                <div class="col-12">
                                    <div class="d-flex justify-content-between">
                                        <button class="btn btn-outline-secondary" onclick="window.location.reload()">
                                            <i class="fas fa-redo me-1"></i> Start Over
                                        </button>
                                        <button class="btn btn-success" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">
                                            <i class="fas fa-arrow-up me-1"></i> Back to Top
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
                
                resultDiv.innerHTML = resultHtml;
                
                // Smooth scroll to results
                setTimeout(() => {
                    resultDiv.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                
            } else {
                throw new Error(responseData.message || 'Failed to get recommendation');
            }
            
        } catch (error) {
            console.error('Error:', error);
            let errorMessage = error.message || 'An unexpected error occurred. Please try again later.';
            
            // More specific error messages based on common issues
            if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
            } else if (error.message.includes('400')) {
                errorMessage = 'Invalid request. Please check your input and try again.';
            } else if (error.message.includes('500')) {
                errorMessage = 'Server error. Please try again later or contact support if the problem persists.';
            }
            
            resultDiv.innerHTML = `
                <div class="alert alert-danger">
                    <div class="d-flex align-items-center">
                        <i class="fas fa-exclamation-triangle fa-2x me-3"></i>
                        <div>
                            <h5 class="alert-heading">Something went wrong</h5>
                            <p class="mb-0">${errorMessage}</p>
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
