$(document).ready(function() {
    // Initialize tooltips
    $('[data-toggle="tooltip"]').tooltip();
    
    // Form submission handler
    $('#profitabilityForm').on('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const totalInvestment = parseFloat($('#total_investment').val());
        const formData = {
            crop_name: $('#crop_name').val().trim(),
            area: parseFloat($('#area').val()),
            // Calculate individual costs based on percentages of total investment
            seed_cost: totalInvestment * 0.25, // 25% for seeds
            input_cost: totalInvestment * 0.3,  // 30% for inputs (fertilizer, pesticide)
            labour_irrigation_cost: totalInvestment * 0.25, // 25% for labor & irrigation
            machinery_transport_cost: totalInvestment * 0.2, // 20% for machinery & transport
            yield_per_acre: parseFloat($('#yield_per_acre').val()),
            market_price: parseFloat($('#market_price').val())
        };
        
        console.log('Sending data to server:', formData); // Debug log
        
        // Validate inputs
        const validation = [];
        
        // Check each field individually
        if (!formData.crop_name || formData.crop_name.trim() === '') {
            validation.push('Crop name is required');
        }
        
        if (isNaN(formData.area) || formData.area <= 0) {
            validation.push('Please enter a valid area (must be greater than 0)');
        }
        
        if (isNaN(formData.yield_per_acre) || formData.yield_per_acre <= 0) {
            validation.push('Please enter a valid yield per acre (must be greater than 0)');
        }
        
        if (isNaN(formData.market_price) || formData.market_price <= 0) {
            validation.push('Please enter a valid market price (must be greater than 0)');
        }
        
        // Check if any validation errors occurred
        if (validation.length > 0) {
            const errorMessage = 'Please fix the following errors:\n' + validation.join('\n');
            showError(errorMessage);
            return;
        }
        
        // Log the data being sent
        console.log('Form data validated successfully:', formData);
        
        // Show loading state
        $('#profitabilityResult').html(`
            <div class="text-center py-5">
                <div class="spinner-border text-success" role="status" style="width: 3rem; height: 3rem;">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">Calculating profitability...</p>
            </div>
        `);
        
        // Make API call
        console.log('Making API call to /api/crop-profitability');
        console.log('Request data:', formData);
        
        // Show loading state
        const loadingHtml = `
            <div class="alert alert-info">
                <div class="d-flex align-items-center">
                    <div class="spinner-border text-primary me-3" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <div>
                        <h5 class="mb-1">Calculating Profitability...</h5>
                        <p class="mb-0">Please wait while we process your request.</p>
                    </div>
                </div>
            </div>`;
        
        $('#profitabilityResult').html(loadingHtml);
        
        // Make the API call
        $.ajax({
            url: '/api/crop-profitability',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(formData),
            success: function(response, status, xhr) {
                console.log('API Response:', response);
                console.log('Status:', status);
                console.log('XHR:', xhr);
                
                if (response && response.status === 'success') {
                    console.log('Displaying results...');
                    displayResults(response);
                } else {
                    const errorMsg = response?.message || 'An error occurred while calculating profitability';
                    console.error('API Error:', errorMsg);
                    showError(errorMsg);
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', {
                    status: status,
                    error: error,
                    responseText: xhr.responseText,
                    statusCode: xhr.status,
                    responseJSON: xhr.responseJSON
                });
                
                let errorMessage = 'Failed to calculate profitability. ';
                
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage += xhr.responseJSON.message;
                } else if (xhr.status === 0) {
                    errorMessage += 'Could not connect to the server. Please check your internet connection.';
                } else if (xhr.status === 500) {
                    errorMessage += 'Server error occurred. Please try again later.';
                } else {
                    errorMessage += 'Please try again.';
                }
                
                showError(errorMessage);
            }
        });
    });
});

function displayResults(data) {
    if (!data || data.status !== 'success') {
        showError('Invalid response from server');
        return;
    }
    
    const profitPercentage = data.profit_percentage.toFixed(2);
    const profitClass = profitPercentage >= 0 ? 'success' : 'danger';
    const profitIcon = profitPercentage >= 0 ? 'arrow-up' : 'arrow-down';
    
    const html = `
        <div class="results-container mt-4" style="animation: fadeIn 0.6s ease-in; color: #000000;">
            <div class="card shadow-lg border-0">
                <div class="card-header bg-primary text-white">
                    <h4 class="mb-0" style="color: #000000 !important;">
                        <i class="fas fa-calculator me-2"></i>Profitability Analysis: ${data.crop_name}
                    </h4>
                </div>
                <div class="card-body" style="color: #000000 !important;">
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <div class="p-3 bg-light rounded-3 h-100" style="background-color: #f8f9fa !important;">
                                <h5 class="mb-3" style="color: #000000 !important;">Investment Breakdown (per acre)</h5>
                                <div class="d-flex justify-content-between mb-2">
                                    <span style="color: #000000 !important;">Total Investment:</span>
                                    <span class="fw-bold" style="color: #000000 !important;">₹${formatNumber(data.total_investment || data.cost_per_acre)}</span>
                                </div>
                                <div class="progress mb-3" style="height: 10px;">
                                    <div class="progress-bar bg-success" role="progressbar" style="width: 25%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100" title="Seeds (25%)"></div>
                                    <div class="progress-bar bg-info" role="progressbar" style="width: 30%" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100" title="Inputs (30%)"></div>
                                    <div class="progress-bar bg-warning" role="progressbar" style="width: 25%" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100" title="Labor & Irrigation (25%)"></div>
                                    <div class="progress-bar bg-danger" role="progressbar" style="width: 20%" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100" title="Machinery & Transport (20%)"></div>
                                </div>
                                <div class="row text-center small">
                                    <div class="col-3">
                                        <div class="text-success">Seeds 25%</div>
                                        <div>₹${formatNumber((data.total_investment || data.cost_per_acre) * 0.25)}</div>
                                    </div>
                                    <div class="col-3">
                                        <div class="text-info">Inputs 30%</div>
                                        <div>₹${formatNumber((data.total_investment || data.cost_per_acre) * 0.3)}</div>
                                    </div>
                                    <div class="col-3">
                                        <div class="text-warning">Labor 25%</div>
                                        <div>₹${formatNumber((data.total_investment || data.cost_per_acre) * 0.25)}</div>
                                    </div>
                                    <div class="col-3">
                                        <div class="text-danger">Machinery 20%</div>
                                        <div>₹${formatNumber((data.total_investment || data.cost_per_acre) * 0.2)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-6 mt-3 mt-md-0">
                            <div class="p-3 bg-light rounded-3 h-100">
                                <h5 class="text-muted mb-3">Income & Profit</h5>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Yield (quintals/acre):</span>
                                    <span class="fw-bold">${data.yield_per_acre} q</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Market Price (per quintal):</span>
                                    <span class="fw-bold">₹${formatNumber(data.market_price)}</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Gross Income (per acre):</span>
                                    <span class="fw-bold text-success">₹${formatNumber(data.gross_income_per_acre)}</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Net Profit (per acre):</span>
                                    <span class="fw-bold ${profitPercentage >= 0 ? 'text-success' : 'text-danger'}">
                                        ₹${formatNumber(Math.abs(data.net_profit_per_acre))} 
                                        <small>(${profitPercentage}%)</small>
                                    </span>
                                </div>
                                <hr>
                                <div class="d-flex justify-content-between fw-bold fs-5">
                                    <span>Total Profit (${data.area} acres):</span>
                                    <span class="text-${profitClass}">
                                        <i class="fas fa-${profitIcon}"></i> ₹${formatNumber(Math.abs(data.total_net_profit))}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Summary Cards -->
                    <div class="row g-4 mb-4">
                        <div class="col-md-4">
                            <div class="card h-100 border-0 shadow-sm">
                                <div class="card-body text-center">
                                    <div class="icon-circle bg-primary bg-opacity-10 text-primary mb-3 mx-auto">
                                        <i class="fas fa-money-bill-wave fa-2x"></i>
                                    </div>
                                    <h5 class="text-muted">Breakeven Yield</h5>
                                    <h3 class="mb-0">${data.breakeven_yield.toFixed(2)} q/acre</h3>
                                    <p class="text-muted small mt-2 mb-0">Minimum yield needed to cover costs</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-4">
                            <div class="card h-100 border-0 shadow-sm">
                                <div class="card-body text-center">
                                    <div class="icon-circle bg-success bg-opacity-10 text-success mb-3 mx-auto">
                                        <i class="fas fa-percentage fa-2x"></i>
                                    </div>
                                    <h5 class="text-muted">Profit Margin</h5>
                                    <h3 class="mb-0 text-${profitClass}">${profitPercentage}%</h3>
                                    <p class="text-muted small mt-2 mb-0">Return on your investment</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-4">
                            <div class="card h-100 border-0 shadow-sm">
                                <div class="card-body text-center">
                                    <div class="icon-circle bg-info bg-opacity-10 text-info mb-3 mx-auto">
                                        <i class="fas fa-chart-line fa-2x"></i>
                                    </div>
                                    <h5 class="text-muted">Market Price</h5>
                                    <h3 class="mb-0">₹${formatNumber(data.market_price)}/q</h3>
                                    <p class="text-muted small mt-2 mb-0">
                                        <a href="${data.market_price_url}" target="_blank" class="text-decoration-none">
                                            Check current prices <i class="fas fa-external-link-alt fa-sm"></i>
                                        </a>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Detailed Breakdown -->
                    <div class="card border-0 shadow-sm mb-4">
                        <div class="card-header bg-light">
                            <h5 class="mb-0">
                                <i class="fas fa-calculator me-2"></i>Detailed Breakdown
                            </h5>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>Description</th>
                                            <th class="text-end">Per Acre</th>
                                            <th class="text-end">Total (${data.area} acres)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Total Cost of Cultivation</td>
                                            <td class="text-end">₹${formatNumber(data.cost_per_acre)}</td>
                                            <td class="text-end fw-bold">₹${formatNumber(data.total_cost)}</td>
                                        </tr>
                                        <tr>
                                            <td>Gross Income</td>
                                            <td class="text-end">₹${formatNumber(data.gross_income_per_acre)}</td>
                                            <td class="text-end fw-bold">₹${formatNumber(data.total_gross_income)}</td>
                                        </tr>
                                        <tr class="table-${profitClass}">
                                            <td><strong>Net Profit/Loss</strong></td>
                                            <td class="text-end fw-bold">
                                                ₹${formatNumber(Math.abs(data.net_profit_per_acre))}
                                                <small>(${profitPercentage}%)</small>
                                            </td>
                                            <td class="text-end fw-bold">
                                                ₹${formatNumber(Math.abs(data.total_net_profit))}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Tips & Recommendations -->
                    <div class="alert alert-info">
                        <div class="d-flex">
                            <i class="fas fa-lightbulb fa-2x me-3 mt-1"></i>
                            <div>
                                <h5 class="alert-heading">Tips to Improve Profitability</h5>
                                <ul class="mb-0">
                                    <li>Consider bulk purchasing of inputs to reduce costs</li>
                                    <li>Explore government subsidies for agricultural inputs</li>
                                    <li>Monitor market prices to sell at optimal times</li>
                                    <li>Implement efficient irrigation to reduce water costs</li>
                                    <li>Consider crop rotation to improve soil health and yields</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <style>
            .icon-circle {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .results-container {
                animation: fadeIn 0.5s ease-in-out;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
        </style>
    `;
    
    $('#profitabilityResult').html(html);
    
    // Animate numbers
    $('.count-up').each(function() {
        $(this).prop('Counter', 0).animate({
            Counter: $(this).text()
        }, {
            duration: 1500,
            easing: 'swing',
            step: function(now) {
                $(this).text(Math.ceil(now));
            }
        });
    });
}

function formatNumber(num) {
    return parseFloat(num).toLocaleString('en-IN', {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2
    });
}

function showError(message) {
    console.error('Showing error message:', message);
    const errorHtml = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert" style="color: #000 !important;">
            <div class="d-flex align-items-center">
                <i class="fas fa-exclamation-triangle me-3" style="font-size: 1.5rem;"></i>
                <div>
                    <h5 class="alert-heading mb-1">Error</h5>
                    <p class="mb-0">${message}</p>
                </div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    $('#profitabilityResult').html(errorHtml);
}
