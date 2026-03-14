// static/js/disease-detection.js
document.addEventListener('DOMContentLoaded', function() {
    console.log("Disease Detection JS loaded");

    // Get DOM elements
    const imageUpload    = document.getElementById('imageUpload');
    const selectImageBtn = document.getElementById('selectImageBtn');
    const detectBtn      = document.getElementById('detectBtn');
    const imagePreview   = document.getElementById('imagePreview');
    const loadingDiv     = document.querySelector('.loading');
    const resultCard     = document.querySelector('.result-card');
    const diseaseName    = document.getElementById('diseaseName');
    const scientificName = document.getElementById('scientificName');
    const confidenceValue= document.getElementById('confidenceValue');
    const diseaseInfo    = document.getElementById('diseaseInfo');

    // === Image selection ===
    selectImageBtn.addEventListener('click', () => {
        imageUpload.click();
    });

    imageUpload.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const file = this.files[0];

            // Validate type
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                showError('Please upload a valid image (JPG, PNG, or WebP).');
                resetPreview();
                return;
            }

            // Validate size (5MB)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                showError('Image size should be less than 5MB.');
                resetPreview();
                return;
            }

            // Show preview (also base64 internally via DataURL)
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.src = e.target.result; // data:image/...;base64,xxxx
                imagePreview.style.display = 'block';
                detectBtn.disabled = false;
                resultCard.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    });

    function resetPreview() {
        imageUpload.value = '';
        imagePreview.src = '';
        imagePreview.style.display = 'none';
        detectBtn.disabled = true;
        resultCard.style.display = 'none';
    }

    // === Detect button click ===
    detectBtn.addEventListener('click', function() {
        if (!imageUpload.files || !imageUpload.files[0]) {
            showError('Please select an image first.');
            return;
        }

        detectDisease(imageUpload.files[0]);
    });

    // === Call backend to detect disease ===
    async function detectDisease(file) {
        const formData = new FormData();
        formData.append('image', file);

        loadingDiv.style.display = 'block';
        resultCard.style.display = 'none';
        detectBtn.disabled = true;

        try {
            const response = await fetch('/api/detect-disease', {
                method: 'POST',
                body: formData
            });

            const data = await handleResponse(response);

            if (!data.success) {
                // Backend returned success=false (no disease / low confidence)
                showError(data.error || 'No disease detected. Try another image.');
                loadingDiv.style.display = 'none';
                detectBtn.disabled = false;
                return;
            }

            handleSuccess(data);
        } catch (error) {
            handleError(error);
        }
    }

    // === Handle HTTP response ===
    async function handleResponse(response) {
        console.log('Response status:', response.status);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            const error = new Error(data.error || 'Failed to detect disease');
            error.response = response;
            error.data = data;
            error.isUserFriendly = true;  // Flag to show message directly to user
            throw error;
        }

        // Handle low confidence or no disease detected
        if (data.success === false) {
            const error = new Error(data.error || 'No disease detected');
            error.isUserFriendly = true;
            error.data = data;
            throw error;
        }

        return data;
    }

    // === Success: update UI with results ===
    function handleSuccess(data) {
        console.log('Detection successful:', data);

        // Update result card with new styling
        resultCard.className = 'disease-result-card';
        resultCard.innerHTML = `
            <div class="result-header">Detection Results</div>
            <div class="disease-name">${data.disease_name}</div>
            <div class="scientific-name">${data.scientific_name}</div>
            <div class="confidence-badge">Confidence: ${(data.confidence * 100).toFixed(2)}%</div>
            <div class="disease-description">
                This is the top disease suggestion from the AI model based on your image.
            </div>
        `;
        diseaseInfo.innerHTML = `
            <p class="mt-3">
                This is the top disease suggestion from the AI model based on your image.
            </p>
        `;

        resultCard.style.display = 'block';
        loadingDiv.style.display = 'none';
        detectBtn.disabled = false;

        resultCard.scrollIntoView({ behavior: 'smooth' });
    }

    // === Error handling ===
    function handleError(error) {
        console.error('Error:', error);

        let errorMessage = 'Error detecting disease';
        
        // Use the error message directly if it's marked as user-friendly
        if (error.isUserFriendly && error.message) {
            errorMessage = error.message;
        } else if (error.response) {
            // Handle different HTTP status codes
            if (error.response.status === 413) {
                errorMessage = 'Image is too large. Please upload an image smaller than 5MB.';
            } else if (error.response.status === 400) {
                errorMessage = 'Invalid image. Please upload a clear photo of a plant or crop.';
            } else if (error.response.status === 500) {
                errorMessage = 'Server error. Please try again later.';
            } else if (error.response.status === 0) {
                errorMessage = 'Network error. Please check your internet connection.';
            }

            // Log additional debug info if available
            if (error.data && error.data.debug) {
                console.debug('Server debug info:', error.data.debug);
            }
        } else if (error.message) {
            // For other errors, use a generic message to avoid technical details
            errorMessage = 'Failed to process the image. Please try again.';
        }

        showError(errorMessage);
        loadingDiv.style.display = 'none';
        detectBtn.disabled = false;
    }

    // === Show bootstrap-like error alert ===
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger mt-3';
        errorDiv.textContent = message;

        const existingAlert = document.querySelector('.alert.alert-danger');
        if (existingAlert) {
            existingAlert.remove();
        }

        const uploadContainer = document.querySelector('.upload-container');
        uploadContainer.parentNode.insertBefore(errorDiv, uploadContainer.nextSibling);

        setTimeout(() => {
            if (errorDiv && errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
});


