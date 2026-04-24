// ========== DATA STORAGE (Using localStorage) ==========
// Initialize default data if not exists
function initializeData() {
    if (!localStorage.getItem('events')) {
        const defaultEvents = [
            { id: 1, title: "National Science Exhibition 2024", description: "Our club won the Gold Award for the innovative water purification system.", date: "2024-03-15" },
            { id: 2, title: "Robotics Workshop", description: "A hands-on workshop on building Arduino-based robots for 50+ students.", date: "2024-01-20" },
            { id: 3, title: "Community Innovation Fair", description: "Presented 15+ solutions for local community problems.", date: "2023-11-10" }
        ];
        localStorage.setItem('events', JSON.stringify(defaultEvents));
    }
    
    if (!localStorage.getItem('gallery')) {
        // Create 8 default images (you can add more through admin panel)
        const defaultImages = [];
        for (let i = 1; i <= 12; i++) {
            defaultImages.push({
                id: i,
                url: `https://picsum.photos/id/${i+20}/400/300`,
                name: `Activity ${i}`
            });
        }
        localStorage.setItem('gallery', JSON.stringify(defaultImages));
    }
    
    if (!localStorage.getItem('admin_logged_in')) {
        localStorage.setItem('admin_logged_in', 'false');
    }
}

// ========== LOAD EVENTS ==========
function loadEvents() {
    const container = document.getElementById('eventsContainer');
    if (!container) return;
    
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    
    if (events.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1;">No events added yet. Check back soon!</p>';
        return;
    }
    
    container.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-date">${formatDate(event.date)}</div>
            <div class="event-content">
                <h3>${escapeHtml(event.title)}</h3>
                <p>${escapeHtml(event.description)}</p>
            </div>
        </div>
    `).join('');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ========== LOAD GALLERY with Facebook Style +More Badge ==========
function loadGallery() {
    const container = document.getElementById('galleryContainer');
    if (!container) return;
    
    const images = JSON.parse(localStorage.getItem('gallery') || '[]');
    const totalImages = images.length;
    
    // Show only first 3 images plus a "more" badge if there are more than 3
    const displayCount = 4; // Show 4 boxes total
    const imageCount = Math.min(images.length, 3); // Show up to 3 actual images
    const remainingCount = totalImages - imageCount;
    
    let html = '';
    
    // Display actual images (up to 3)
    for (let i = 0; i < imageCount; i++) {
        html += `
            <div class="gallery-item" onclick="openLightbox('${images[i].url}')">
                <img src="${images[i].url}" alt="${escapeHtml(images[i].name)}">
            </div>
        `;
    }
    
    // If there are more images, show the 4th box with "+X more" badge
    if (remainingCount > 0) {
        html += `
            <div class="gallery-item" onclick="openGalleryModal()">
                <img src="${images[0]?.url || 'https://via.placeholder.com/400x300?text=More+Photos'}" alt="More Photos">
                <div class="badge-more">+${remainingCount} more</div>
            </div>
        `;
    } else if (images.length === 4) {
        // Exactly 4 images - show all 4 normally
        html += `
            <div class="gallery-item" onclick="openLightbox('${images[3].url}')">
                <img src="${images[3].url}" alt="${escapeHtml(images[3].name)}">
            </div>
        `;
    } else if (images.length < 4 && images.length > 0) {
        // Less than 4 images, fill with placeholders
        for (let i = images.length; i < 4; i++) {
            html += `
                <div class="gallery-item" style="background:#e2e8f0; display:flex; align-items:center; justify-content:center;">
                    <i class="fas fa-camera" style="font-size:40px; color:#a0aec0;"></i>
                </div>
            `;
        }
    }
    
    container.innerHTML = html;
}

// Lightbox functions
function openLightbox(imageUrl) {
    let lightbox = document.getElementById('lightbox');
    if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.id = 'lightbox';
        lightbox.className = 'lightbox';
        lightbox.onclick = closeLightbox;
        document.body.appendChild(lightbox);
    }
    lightbox.innerHTML = `<img src="${imageUrl}" alt="Gallery Image">`;
    lightbox.classList.add('active');
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) lightbox.classList.remove('active');
}

function openGalleryModal() {
    // Show all images in a modal
    const images = JSON.parse(localStorage.getItem('gallery') || '[]');
    let modal = document.getElementById('galleryModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'galleryModal';
        modal.style.cssText = `
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.95);
            z-index: 2000;
            overflow-y: auto;
            padding: 80px 20px;
        `;
        modal.onclick = (e) => {
            if (e.target === modal) modal.style.display = 'none';
        };
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div style="max-width:1000px; margin:0 auto;">
            <button onclick="document.getElementById('galleryModal').style.display='none'" style="position:fixed; top:20px; right:30px; background:white; border:none; font-size:30px; cursor:pointer; width:50px; height:50px; border-radius:50%;">&times;</button>
            <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:20px;">
                ${images.map(img => `
                    <div style="cursor:pointer;" onclick="openLightbox('${img.url}')">
                        <img src="${img.url}" style="width:100%; aspect-ratio:1/0.8; object-fit:cover; border-radius:10px;">
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    modal.style.display = 'block';
}

// ========== CONTACT FORM ==========
function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('contactName').value;
        const email = document.getElementById('contactEmail').value;
        const message = document.getElementById('contactMessage').value;
        const msgDiv = document.getElementById('formMessage');
        
        // Simulate sending (you can replace with actual email logic)
        if (name && email && message) {
            msgDiv.textContent = 'Thank you! Your message has been sent. We will contact you soon.';
            msgDiv.className = 'form-message success';
            form.reset();
            setTimeout(() => {
                msgDiv.style.display = 'none';
            }, 5000);
        } else {
            msgDiv.textContent = 'Please fill all fields.';
            msgDiv.className = 'form-message error';
        }
    });
}

// ========== ESCAPE HTML for Security ==========
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    loadEvents();
    loadGallery();
    setupContactForm();
});