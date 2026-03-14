// Pesticide Suggestion Form Handling
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('pesticideForm');
    if (!form) return;

    // Enable Bootstrap form validation
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }
        
        const resultDiv = document.getElementById('pesticideResult');
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        
        try {
            // Update UI for loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Processing...';
            
            resultDiv.innerHTML = `
                <div class="alert alert-warning">
                    <div class="d-flex align-items-center">
                        <div class="spinner-border spinner-border-sm me-2"></div>
                        <div>Analyzing your pest/disease information...</div>
                    </div>
                </div>`;
            
            // Get form data
            const cropName = document.getElementById('cropName').value.trim();
            const pestType = document.getElementById('pestType').value.trim();
            const severity = document.getElementById('severity').value || 'moderate';
            const soilType = document.getElementById('soilTypePest').value || '';
            
            if (!cropName) {
                throw new Error('Please enter a crop name');
            }
            
            const formData = {
                crop: cropName.toLowerCase(),  // Convert to lowercase for consistent matching
                pest_type: pestType || null,   // Send null if no pest type specified
                severity: severity,
                soil_type: soilType || null    // Include soil type in the request
            };
            
            console.log('Sending data to server:', formData);

            // Prepare request data
            const requestData = {
                crop: formData.crop,
                pest_type: formData.pest_type || '',
                severity: formData.severity || 'moderate',
                soil_type: formData.soil_type || ''  // Include soil type in the request
            };
            
            console.log('Sending request to /api/pesticide-suggestion with data:', requestData);
            
            // Make API request using relative URL
            const response = await fetch('/api/pesticide-suggestion', {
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
            
            const data = await response.json();
            console.log('Pesticide API Response:', data);
            
            if (data.status === 'success' && data.recommended_pesticides) {
                // Format recommendations
                const recommendations = data.recommended_pesticides && data.recommended_pesticides.length > 0
                    ? data.recommended_pesticides.map(pest => {
                        const urgencyClass = pest.urgency === 'high' ? 'danger' : 
                                          pest.urgency === 'medium' ? 'warning' : 'info';
                        
                        return `<div class="card mb-3 border-${pest.urgency === 'high' ? 'danger' : pest.urgency === 'low' ? 'info' : 'warning'}">
                                    <div class="card-header bg-${pest.urgency === 'high' ? 'danger' : pest.urgency === 'low' ? 'info' : 'warning'} bg-opacity-10 d-flex justify-content-between align-items-center">
                                        <h5 class="mb-0">${pest.name} <span class="badge bg-${pest.urgency === 'high' ? 'danger' : pest.urgency === 'low' ? 'info' : 'warning'}">${pest.urgency} priority</span></h5>
                                        <span class="badge bg-secondary">${pest.type}</span>
                                    </div>
                                    <div class="card-body">
                                        ${pest.recommendation ? `<div class="alert alert-${pest.urgency === 'high' ? 'danger' : 'info'} bg-opacity-10">
                                            <i class="fas fa-lightbulb me-2"></i>${pest.recommendation}
                                        </div>` : ''}
                                        
                                        <div class="row">
                                            <div class="col-md-6">
                                                <div class="p-3 mb-3 bg-light rounded">
                                                    <h6><i class="fas fa-bug text-danger me-2"></i>Target Pests</h6>
                                                    <p class="mb-0">${pest.target_pests || 'General pests'}</p>
                                                </div>
                                                <div class="p-3 bg-light rounded">
                                                    <h6><i class="fas fa-flask text-primary me-2"></i>Dosage</h6>
                                                    <p class="mb-0">${pest.dosage || 'Follow manufacturer\'s instructions'}</p>
                                                </div>
                                            </div>
                                            <div class="col-md-6">
                                                <div class="p-3 mb-3 bg-light rounded">
                                                    <h6><i class="fas fa-clock text-warning me-2"></i>Safety Period</h6>
                                                    <p class="mb-0">${pest.safety_period || 'Check product label'}</p>
                                                </div>
                                                <div class="p-3 bg-light rounded">
                                                    <h6><i class="fas fa-exclamation-triangle text-danger me-2"></i>Precautions</h6>
                                                    <p class="mb-0">${pest.precautions || 'Wear protective clothing and follow all safety instructions'}</p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        ${pest.notes ? `
                                            <div class="alert alert-warning mt-3">
                                                <h6><i class="fas fa-sticky-note me-2"></i>Additional Notes</h6>
                                                <p class="mb-0">${pest.notes}</p>
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>`;
                    }).join('')
                    : '<div class="alert alert-warning">No specific recommendations found. Please consult with an agricultural expert.</div>';
                
                let resultHtml = `
                    <div class="card border-success pesticide-card">
                        <div class="card-header bg-success text-white d-flex justify-content-between align-items-center">
                            <h4 class="mb-0"><i class="fas fa-spray-can me-2"></i> Pesticide Recommendations</h4>
                            <span class="badge bg-light text-dark">${data.crop.charAt(0).toUpperCase() + data.crop.slice(1)}</span>
                        </div>`; 
                        
                if (data.pest_type) {
                    resultHtml += `
                        <div class="card-header bg-light">
                            <h5 class="mb-0">Target Pest: <span class="text-primary">${data.pest_type}</span></h5>
                        </div>`;
                }
                
                // Add the main content
                resultHtml += `
                    <div class="card-body">
                        <div class="alert alert-success">
                            <i class="fas fa-info-circle me-2"></i>
                            Based on your input for <strong>${data.crop}</strong>${data.pest_type ? ` and pest type <strong>${data.pest_type}</strong>` : ''}, here are our recommendations:
                        </div>
                        <div class="mt-3">
                            <h5>Recommended Pesticides:</h5>
                            ${recommendations}
                        </div>
                        <div class="alert alert-warning mt-3">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            <strong>Important:</strong> Always follow the manufacturer's instructions and safety precautions when applying pesticides. 
                            The recommendations provided are for informational purposes only and should be used in accordance with local regulations.
                        </div>`;

                // Add PHI information if available
                if (data.phi) {
                    resultHtml += `
                        <div class="alert alert-info mt-3">
                            <i class="fas fa-clock me-2"></i>
                            <strong>Pre-Harvest Interval (PHI):</strong> ${data.phi}
                        </div>`;
                }

                // Add footer with action buttons
                resultHtml += `
                    </div>
                    <div class="card-footer bg-light">
                        <div class="d-grid gap-2 d-md-flex justify-content-md-end">
                            <button class="btn btn-outline-secondary me-md-2" onclick="window.location.reload()">
                                <i class="fas fa-redo me-1"></i> New Search
                            </button>
                            <button class="btn btn-success" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">
                                <i class="fas fa-arrow-up me-1"></i> Back to Top
                            </button>
                        </div>
                    </div>`;
                
                resultDiv.innerHTML = resultHtml;
                
                // Smooth scroll to results
                setTimeout(() => {
                    resultDiv.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                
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
                            <h5 class="alert-heading">Error</h5>
                            <p class="mb-0">${error.message || 'An error occurred. Please try again.'}</p>
                        </div>
                    </div>
                </div>`;
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});
