// ==========================================
// 1. DATA & KONFIGURASI
// ==========================================
const API_KEY = "AIzaSyA_FQEAGDCgO3gr7oQ8iRdKQnu1LRFcQ7U";

const database = {
    madiun: {
        title: "Video Cerita Madiun Kita",
        desc: "Pelajari cerita, budaya, dan hal menarik tentang Madiun.",
        type: "youtube", 
        itemsPerPage: 8, 
        data: [
            "uY7YVSBAKEI", "4mfpvvHkR1U", "QNXkC_MTn7U",
            "_BavVzwSNv0", "8Cc5RRqgxeI", "o7cxGmBJ_gM",
            "iKlxCHaGvoM", "SjvT-BoW2R0", "bAMHjoUR5tM",
            "qxgdxI7Xdkc", "foGugNO6xsI", "At4ybNSWVhI",
            "ZjWqxR1u7tQ", "GSNdW89tEDc", "PmT-tB9LWD4",
            "CIWjFyON24Q", "Q6mnJ7GMTAY", "LcTZ3dJ5MhA",
            "N0fQXGFmCxw", "4LKlHZt9Rac", "r-bqHvSzwvY",
            "cU70uzPspQs", "iuUe86c7iXg"
        ]
    },
    sains: {
        title: "Rahasia Sains Harian",
        desc: "Temukan keajaiban sains dari aktivitas kita sehari-hari.",
        type: "tiktok", 
        itemsPerPage: 10, 
        data: [
            "https://www.tiktok.com/@winduka/video/7614288340421971207",
            "https://www.tiktok.com/@winduka/video/7614289137260072208",
            "https://www.tiktok.com/@winduka/video/7614371844623191314",
            "https://www.tiktok.com/@winduka/video/7614412569289231636",
            "https://www.tiktok.com/@winduka/video/7614480489843313921",
            "https://www.tiktok.com/@winduka/video/7614516894044982536",
            "https://www.tiktok.com/@winduka/video/7614780573814721812",
            "https://www.tiktok.com/@winduka/video/7615106718288170261",
            "https://www.tiktok.com/@winduka/video/7615536778698640641",
            "https://www.tiktok.com/@winduka/video/7615674592509578504",
            "https://www.tiktok.com/@winduka/video/7616038320790834433",
            "https://www.tiktok.com/@winduka/video/7616053891779759381",
            "https://www.tiktok.com/@winduka/video/7619938214991695124"
        ] 
    }
};

let activeCategoryData = [];
let activeCategoryType = "";
let allVideos = []; 
let currentSearchData = []; 
let apiErrorOccurred = false;

let ITEMS_PER_PAGE = 8;
let currentPage = 1;
let userData = {};

const loginView = document.getElementById('loginView');
const landingView = document.getElementById('landingView');
const galleryView = document.getElementById('galleryView');
const galleryTitle = document.getElementById('galleryTitle');
const galleryDesc = document.getElementById('galleryDesc');
const videoGrid = document.getElementById('videoGrid');
const paginationContainer = document.getElementById('pagination');
const searchInput = document.getElementById('searchInput');
const videoCountDisplay = document.getElementById('videoCount');
const modal = document.getElementById('videoModal');
const modalContainer = document.getElementById('modalContainer');
const modalOverlay = document.getElementById('modalOverlay');
const closeBtn = document.getElementById('closeBtn');
const iframeWrapper = document.getElementById('iframeWrapper');
const modalTitle = document.getElementById('modalTitle');
const greetingName = document.getElementById('greetingName');

let countdownInterval;

// ==========================================
// FUNGSI AVATAR & DROPDOWN
// ==========================================
function toggleProfileDropdown() {
    document.getElementById('profileDropdown').classList.toggle('active');
}

window.addEventListener('click', function(e) {
    const userProfile = document.getElementById('userProfile');
    if (userProfile && !userProfile.contains(e.target)) {
        document.getElementById('profileDropdown').classList.remove('active');
    }
});

function openAbout(event) {
    if(event) event.preventDefault();
    document.getElementById('profileDropdown').classList.remove('active');
    document.getElementById('aboutModal').classList.add('active');
}

function closeAbout() {
    document.getElementById('aboutModal').classList.remove('active');
}

function openLogoutConfirm(event) {
    if(event) event.preventDefault();
    document.getElementById('profileDropdown').classList.remove('active');
    document.getElementById('logoutModal').classList.add('active');
}

function closeLogoutConfirm() {
    document.getElementById('logoutModal').classList.remove('active');
}

function performLogout() {
    closeLogoutConfirm();
    userData = {};
    localStorage.removeItem('animasiEduUser'); // Menghapus sesi login dari browser
    document.getElementById('loginForm').reset();
    
    document.getElementById('userProfile').style.display = 'none';
    document.getElementById('landingView').style.display = 'none';
    document.getElementById('galleryView').style.display = 'none';
    document.getElementById('appFooter').style.display = 'none'; // Sembunyikan footer saat logout
    document.getElementById('loginView').style.display = 'flex';
}

// ==========================================
// FUNGSI LOGIN
// ==========================================
async function handleLogin(event) {
    event.preventDefault(); // Mencegah reload halaman
    
    const submitBtn = event.target.querySelector('.btn-login');
    const originalBtnText = submitBtn.innerText;
    
    // Ubah tombol jadi status loading
    submitBtn.innerText = "Memuat Data...";
    submitBtn.disabled = true;

    // Simpan data pengguna
    userData = {
        nama: document.getElementById('inputNama').value,
        sekolah: document.getElementById('inputSekolah').value,
        kecamatan: document.getElementById('inputKecamatan').value,
        guru: document.getElementById('inputGuru').value,
        kelas: document.getElementById('inputKelas').value
    };

    // Simpan ke Local Storage agar sesi login tidak hilang saat direfresh
    localStorage.setItem('animasiEduUser', JSON.stringify(userData));

    // ==============================================================
    // PASTE-KAN URL DARI GOOGLE APPS SCRIPT ANDA DI ANTARA TANDA KUTIP DI BAWAH INI
    // ==============================================================
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw2ck4ZCh1JAFAQUr9aN4OUD3iCNSEQ6aPenHggysACpdkv2vs8XgJqC9Ong6QyjcHl/exec'; 

    try {
        // Mengirim data ke Google Sheets tanpa membuat halaman berpindah
        if (SCRIPT_URL !== 'URL_WEB_APP_ANDA_DISINI') {
            await fetch(SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // Penting agar tidak di-blokir browser
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });
        }
    } catch (error) {
        console.error('Error saat menyimpan ke Excel:', error);
        // Siswa tetap masuk aplikasi walau koneksi terputus
    }

    // Ubah teks sapaan dengan nama depan siswa
    const namaDepan = userData.nama.split(' ')[0];
    greetingName.textContent = `Halo, ${namaDepan}!`;

    // Kembalikan kondisi tombol
    submitBtn.innerText = originalBtnText;
    submitBtn.disabled = false;

    // Sembunyikan halaman login, tampilkan landing view
    loginView.style.display = 'none';
    landingView.style.display = 'flex';
    document.getElementById('userProfile').style.display = 'block'; // Tampilkan avatar
    document.getElementById('appFooter').style.display = 'block'; // Tampilkan footer
    window.scrollTo(0, 0);
}

// ==========================================
// MANAJEMEN TAMPILAN
// ==========================================
function openCategory(categoryKey) {
    landingView.style.display = 'none';
    galleryView.style.display = 'flex'; 
    document.getElementById('userProfile').style.display = 'none'; // Sembunyikan avatar saat masuk galeri

    const selectedCategory = database[categoryKey];
    activeCategoryData = selectedCategory.data;
    activeCategoryType = selectedCategory.type; 
    
    ITEMS_PER_PAGE = selectedCategory.itemsPerPage || 8;

    galleryTitle.textContent = selectedCategory.title;
    galleryDesc.textContent = selectedCategory.desc;
    searchInput.value = '';

    if (activeCategoryType === "youtube") {
        videoGrid.classList.remove('tiktok-grid');
        fetchYouTubeData();
    } else if (activeCategoryType === "tiktok") {
        videoGrid.classList.add('tiktok-grid');
        fetchTikTokData();
    }
    
    window.scrollTo(0, 0); 
}

function goBackToLanding() {
    galleryView.style.display = 'none';
    landingView.style.display = 'flex';
    document.getElementById('userProfile').style.display = 'block'; // Tampilkan kembali avatar di dashboard utama
    if(countdownInterval) clearInterval(countdownInterval);
    closeModal();
    window.scrollTo(0, 0);
}

function startCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);

    function update() {
        const now = new Date();
        let nextSunday = new Date();
        
        nextSunday.setDate(now.getDate() + (7 - now.getDay()) % 7);
        if (now.getDay() === 0 && now.getHours() >= 8) {
             nextSunday.setDate(now.getDate() + 7);
        }
        nextSunday.setHours(8, 0, 0, 0); 

        const diff = nextSunday - now;

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);

        const elDays = document.getElementById('cd-days');
        const elHours = document.getElementById('cd-hours');
        const elMins = document.getElementById('cd-mins');
        const elSecs = document.getElementById('cd-secs');

        if (elDays) elDays.innerText = d;
        if (elHours) elHours.innerText = h < 10 ? '0' + h : h;
        if (elMins) elMins.innerText = m < 10 ? '0' + m : m;
        if (elSecs) elSecs.innerText = s < 10 ? '0' + s : s;
    }

    update(); 
    countdownInterval = setInterval(update, 1000);
}

function renderVideos(data, isSearching = false, page = 1) {
    currentSearchData = data;
    currentPage = page;
    
    videoGrid.innerHTML = '';
    videoCountDisplay.textContent = `${data.length} Video`;

    let startIndex, endIndex, totalItemsForPagination;
    let currentCardCount = 0;
    
    if (!isSearching) {
        totalItemsForPagination = data.length + 1; 
        startIndex = page === 1 ? 0 : ((page - 1) * ITEMS_PER_PAGE) - 1;
        endIndex = page === 1 ? ITEMS_PER_PAGE - 1 : startIndex + ITEMS_PER_PAGE;
    } else {
        totalItemsForPagination = data.length;
        startIndex = (page - 1) * ITEMS_PER_PAGE;
        endIndex = startIndex + ITEMS_PER_PAGE;
    }

    const paginatedData = data.slice(startIndex, endIndex);
    currentCardCount = paginatedData.length;

    if (!isSearching && page === 1) {
        const countdownCard = document.createElement('div');
        countdownCard.className = 'video-card countdown-card';
        countdownCard.innerHTML = `
            <div style="width: 100%;">
                <div style="color: #93c5fd; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 10px; letter-spacing: 1px;">Segera Hadir</div>
                <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 10px; line-height: 1.3;">Video Baru Setiap Minggu!</h3>
                <p style="font-size: 0.9rem; color: #e2e8f0;">Nantikan animasi pembelajaran terbaru yang dirilis dalam:</p>
                <div class="countdown-timer">
                    <div class="countdown-item"><div class="countdown-value" id="cd-days">0</div><div class="countdown-label">Hari</div></div>
                    <div class="countdown-item"><div class="countdown-value" id="cd-hours">00</div><div class="countdown-label">Jam</div></div>
                    <div class="countdown-item"><div class="countdown-value" id="cd-mins">00</div><div class="countdown-label">Mnt</div></div>
                    <div class="countdown-item"><div class="countdown-value" id="cd-secs">00</div><div class="countdown-label">Dtk</div></div>
                </div>
            </div>
        `;
        videoGrid.appendChild(countdownCard);
        startCountdown();
        currentCardCount += 1; 
    }

    if (apiErrorOccurred && data.length > 0 && page === 1) {
        const errorBanner = document.createElement('div');
        errorBanner.className = 'api-error-banner';
        errorBanner.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <strong>Info:</strong> API Key diblokir. Judul asli dan video tetap berhasil dimuat.
        `;
        videoGrid.appendChild(errorBanner);
    }

    if (paginatedData.length === 0) {
        videoGrid.innerHTML = `<div class="no-results"><h3>Video tidak ditemukan</h3><p>Belum ada video di kategori ini atau coba pencarian lain.</p></div>`;
        renderPagination(0, 1);
        return;
    }

    paginatedData.forEach(video => {
        const card = document.createElement('div');
        card.className = 'video-card';
        const formatClass = video.type === 'tiktok' ? 'format-tiktok' : '';
        card.innerHTML = `
            <div class="thumbnail-container ${formatClass}">
                <img src="${video.thumbnail}" alt="${video.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80'">
                <div class="duration-badge">${video.duration}</div>
                <div class="play-overlay"><div class="play-icon"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div></div>
            </div>
            <div class="card-content">
                <div class="card-category">${video.category}</div>
                <h3 class="card-title">${video.title}</h3>
                <p class="card-desc">${video.description}</p>
            </div>
        `;
        card.addEventListener('click', () => openModal(video));
        videoGrid.appendChild(card);
    });

    const emptySlots = ITEMS_PER_PAGE - currentCardCount;
    for (let i = 0; i < emptySlots; i++) {
        const dummyCard = document.createElement('div');
        dummyCard.className = 'video-card dummy-card';
        dummyCard.style.visibility = 'hidden';
        dummyCard.style.pointerEvents = 'none';
        dummyCard.style.boxShadow = 'none';
        dummyCard.style.border = 'none';
        dummyCard.style.background = 'transparent';
        const formatClass = activeCategoryType === 'tiktok' ? 'format-tiktok' : '';
        dummyCard.innerHTML = `
            <div class="thumbnail-container ${formatClass}" style="background: transparent;"></div>
            <div class="card-content"><div>&nbsp;</div><h3>&nbsp;</h3><p>&nbsp;</p></div>
        `;
        videoGrid.appendChild(dummyCard);
    }
    renderPagination(totalItemsForPagination, page);
}

function renderPagination(totalItems, activePage) {
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (totalPages <= 1) return; 

    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.innerText = 'Sebelumnya';
    prevBtn.disabled = activePage === 1;
    prevBtn.addEventListener('click', () => {
        renderVideos(currentSearchData, searchInput.value.length > 0, activePage - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `page-btn ${i === activePage ? 'active' : ''}`;
        pageBtn.innerText = i;
        pageBtn.addEventListener('click', () => {
            renderVideos(currentSearchData, searchInput.value.length > 0, i);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationContainer.appendChild(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.innerText = 'Selanjutnya';
    nextBtn.disabled = activePage === totalPages;
    nextBtn.addEventListener('click', () => {
        renderVideos(currentSearchData, searchInput.value.length > 0, activePage + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    paginationContainer.appendChild(nextBtn);
}

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredVideos = allVideos.filter(video => {
        return video.title.toLowerCase().includes(searchTerm) || 
               video.category.toLowerCase().includes(searchTerm) ||
               video.description.toLowerCase().includes(searchTerm);
    });
    renderVideos(filteredVideos, searchTerm.length > 0, 1);
});

function openModal(video) {
    modalTitle.textContent = video.title;
    if (video.type === 'tiktok') {
        modalContainer.classList.add('modal-tiktok');
        iframeWrapper.innerHTML = `<iframe src="${video.embedUrl}" title="${video.title}" allow="encrypted-media;" allowfullscreen></iframe>`;
    } else {
        modalContainer.classList.remove('modal-tiktok');
        iframeWrapper.innerHTML = `<iframe src="${video.embedUrl}?autoplay=1&rel=0&modestbranding=1" title="${video.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.classList.remove('active');
    setTimeout(() => { 
        iframeWrapper.innerHTML = ''; 
        modalContainer.classList.remove('modal-tiktok'); 
    }, 300);
    document.body.style.overflow = '';
}

closeBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });

function parseYouTubeDuration(duration) {
    if (!duration) return 'Tonton';
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    const hours = (parseInt(match[1]) || 0);
    const minutes = (parseInt(match[2]) || 0);
    const seconds = (parseInt(match[3]) || 0);
    let result = '';
    if (hours > 0) result += hours + ':';
    result += (minutes < 10 && hours > 0 ? '0' : '') + minutes + ':';
    result += (seconds < 10 ? '0' : '') + seconds;
    return result || 'Tonton';
}

async function fetchYouTubeData() {
    if (activeCategoryData.length === 0) { allVideos = []; renderVideos([], false, 1); return; }
    try {
        videoGrid.innerHTML = '<div class="no-results"><h3>Memuat video YouTube...</h3><p>Mohon tunggu sebentar.</p></div>';
        const idsString = activeCategoryData.join(',');
        const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${idsString}&key=${API_KEY}`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        if (data.items && data.items.length > 0) {
            allVideos = data.items.map((item, index) => {
                let desc = item.snippet.description;
                if (desc.length > 130) desc = desc.substring(0, 130) + '...';
                return {
                    id: index + 1,
                    category: "Cerita Madiun Kita",
                    title: item.snippet.title,
                    description: desc || "Tidak ada deskripsi tersedia.",
                    thumbnail: item.snippet.thumbnails.high ? item.snippet.thumbnails.high.url : item.snippet.thumbnails.default.url,
                    duration: parseYouTubeDuration(item.contentDetails.duration),
                    embedUrl: `https://www.youtube.com/embed/${item.id}`,
                    type: 'youtube'
                };
            });
            allVideos.reverse();
            apiErrorOccurred = false;
            renderVideos(allVideos, false, 1);
        } else { throw new Error("Data video tidak ditemukan."); }
    } catch (error) {
        apiErrorOccurred = true;
        allVideos = await Promise.all(activeCategoryData.map(async (id, index) => {
            let realTitle = `Video Animasi ${index + 1}`;
            try {
                const oembedRes = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${id}`);
                const oembedData = await oembedRes.json();
                if (oembedData.title) realTitle = oembedData.title;
            } catch (e) {}
            return {
                id: index + 1,
                category: "Cerita Madiun Kita",
                title: realTitle,
                description: "Catatan: Deskripsi lengkap tidak tersedia saat dalam mode cadangan.",
                thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
                duration: "Tonton",
                embedUrl: `https://www.youtube.com/embed/${id}`,
                type: 'youtube'
            };
        }));
        allVideos.reverse();
        renderVideos(allVideos, false, 1);
    }
}

async function fetchTikTokData() {
    if (activeCategoryData.length === 0) { allVideos = []; renderVideos([], false, 1); return; }
    videoGrid.innerHTML = '<div class="no-results"><h3>Memuat video TikTok...</h3><p>Mengambil data dari server...</p></div>';
    try {
        allVideos = await Promise.all(activeCategoryData.map(async (url, index) => {
            let title = `Rahasia Sains Eps ${index + 1}`;
            let desc = "Penerapan dan keajaiban sains di sekitar kita.";
            let thumbnail = ""; 
            const matchId = url.match(/video\/(\d+)/);
            const videoId = matchId ? matchId[1] : "";
            try {
                const res = await fetch(`https://noembed.com/embed?url=${url}`);
                const data = await res.json();
                if (data.title) title = data.title;
                if (data.author_name) desc = `Kreator: ${data.author_name}`;
                if (data.thumbnail_url) thumbnail = data.thumbnail_url;
            } catch (e) {}
            return {
                id: index + 1,
                category: "Sains Harian",
                title: title,
                description: desc,
                thumbnail: thumbnail,
                duration: "TikTok",
                embedUrl: `https://www.tiktok.com/embed/v2/${videoId}`,
                type: 'tiktok' 
            };
        }));
        allVideos.reverse();
        apiErrorOccurred = false;
        renderVideos(allVideos, false, 1);
    } catch (error) {
        videoGrid.innerHTML = `<div class="no-results"><h3>Gagal memuat video TikTok</h3><p>Pastikan URL video sudah benar.</p></div>`;
    }
}

// ==========================================
// CEK STATUS LOGIN SAAT HALAMAN DIMUAT
// ==========================================
window.onload = function() {
    const storedUser = localStorage.getItem('animasiEduUser');
    if (storedUser) {
        // Jika ada data user di browser, lewati halaman login
        userData = JSON.parse(storedUser);
        const namaDepan = userData.nama.split(' ')[0];
        greetingName.textContent = `Halo, ${namaDepan}!`;
        
        loginView.style.display = 'none';
        landingView.style.display = 'flex';
        document.getElementById('userProfile').style.display = 'block'; 
        document.getElementById('appFooter').style.display = 'block'; 
    }
};
