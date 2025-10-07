// script.js
class NASAAPOD {
    constructor() {
        this.apiKey = 'TZn4NDyWoec3gElaSvye0MDxx6H7YlRNRUL3lNZ9'; // ใช้ DEMO_KEY สำหรับ testing หรือขอ API Key จริงจาก NASA
        this.baseUrl = 'https://api.nasa.gov/planetary/apod';
        this.currentData = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.setMaxDate();
        this.fetchAPOD();
    }

    initializeElements() {
        // Form elements
        this.datePicker = document.getElementById('date-picker');
        this.todayBtn = document.getElementById('today-btn');
        
        // Content containers
        this.loadingElement = document.getElementById('loading');
        this.apodContainer = document.getElementById('apod-container');
        this.errorMessage = document.getElementById('error-message');
        
        // APOD content elements
        this.mediaContainer = document.getElementById('media-container');
        this.apodTitle = document.getElementById('apod-title');
        this.dateBadge = document.getElementById('date-badge');
        this.apodExplanation = document.getElementById('apod-explanation');
        this.apodCopyright = document.getElementById('apod-copyright');
        this.apodMediaType = document.getElementById('apod-media-type');
        
        // Action buttons
        this.hdBtn = document.getElementById('hd-btn');
        this.shareBtn = document.getElementById('share-btn');
        this.retryBtn = document.getElementById('retry-btn');
        
        // Modal
        this.modal = document.getElementById('hd-modal');
        this.hdImage = document.getElementById('hd-image');
        this.closeModal = document.querySelector('.close');
    }

    setupEventListeners() {
        this.datePicker.addEventListener('change', (e) => {
            this.fetchAPOD(e.target.value);
        });

        this.todayBtn.addEventListener('click', () => {
            this.datePicker.value = '';
            this.fetchAPOD();
        });

        this.hdBtn.addEventListener('click', () => {
            this.showHDImage();
        });

        this.shareBtn.addEventListener('click', () => {
            this.shareAPOD();
        });

        this.retryBtn.addEventListener('click', () => {
            this.fetchAPOD(this.datePicker.value || '');
        });

        this.closeModal.addEventListener('click', () => {
            this.modal.style.display = 'none';
        });

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.modal.style.display = 'none';
            }
        });
    }

    setMaxDate() {
        const today = new Date().toISOString().split('T')[0];
        this.datePicker.max = today;
        
        // Set default to today
        this.datePicker.value = today;
    }

    async fetchAPOD(date = '') {
        this.showLoading();
        this.hideError();
        this.hideAPOD();

        try {
            const url = this.buildURL(date);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.currentData = data;
            this.displayAPOD(data);
            
        } catch (error) {
            console.error('Error fetching APOD:', error);
            this.showError('Failed to fetch Astronomy Picture of the Day. Please try again later.');
        }
    }

    buildURL(date) {
        const params = new URLSearchParams({
            api_key: this.apiKey,
            thumbs: true
        });

        if (date) {
            params.append('date', date);
        }

        return `${this.baseUrl}?${params.toString()}`;
    }

    displayAPOD(data) {
        this.hideLoading();
        this.showAPOD();

        // Set basic information
        this.apodTitle.textContent = data.title;
        this.dateBadge.textContent = this.formatDate(data.date);
        this.apodExplanation.textContent = data.explanation;
        this.apodCopyright.textContent = data.copyright || 'Public Domain';
        this.apodMediaType.textContent = data.media_type;

        // Handle media (image or video)
        this.displayMedia(data);

        // Show/hide HD button based on media type
        this.hdBtn.style.display = data.media_type === 'image' && data.hdurl ? 'block' : 'none';
    }

    displayMedia(data) {
        this.mediaContainer.innerHTML = '';

        if (data.media_type === 'image') {
            const img = document.createElement('img');
            img.src = data.url;
            img.alt = data.title;
            img.loading = 'lazy';
            
            img.onload = () => {
                this.hideLoading();
            };
            
            img.onerror = () => {
                // Fallback to thumbnail if available
                if (data.thumbnail_url) {
                    img.src = data.thumbnail_url;
                } else {
                    this.showError('Failed to load image.');
                }
            };
            
            this.mediaContainer.appendChild(img);
            
        } else if (data.media_type === 'video') {
            const iframe = document.createElement('iframe');
            iframe.src = data.url;
            iframe.frameBorder = '0';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            
            this.mediaContainer.appendChild(iframe);
        }
    }

    showHDImage() {
        if (this.currentData && this.currentData.hdurl) {
            this.hdImage.src = this.currentData.hdurl;
            this.hdImage.alt = this.currentData.title + ' (HD)';
            this.modal.style.display = 'block';
        }
    }

    async shareAPOD() {
        if (!this.currentData) return;

        const shareData = {
            title: this.currentData.title,
            text: this.currentData.explanation.substring(0, 100) + '...',
            url: this.currentData.url || window.location.href
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // Fallback: copy to clipboard
                await navigator.clipboard.writeText(shareData.url);
                alert('Link copied to clipboard!');
            }
        } catch (error) {
            console.error('Error sharing:', error);
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    showLoading() {
        this.loadingElement.style.display = 'block';
    }

    hideLoading() {
        this.loadingElement.style.display = 'none';
    }

    showAPOD() {
        this.apodContainer.style.display = 'block';
    }

    hideAPOD() {
        this.apodContainer.style.display = 'none';
    }

    showError(message) {
        this.hideLoading();
        this.hideAPOD();
        this.errorMessage.style.display = 'block';
        document.getElementById('error-text').textContent = message;
    }

    hideError() {
        this.errorMessage.style.display = 'none';
    }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('hd-modal');
        if (modal.style.display === 'block') {
            modal.style.display = 'none';
        }
    }
});

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NASAAPOD();
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}