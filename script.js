// ==========================================
// 1. DATA & KONFIGURASI
// ==========================================
const API_KEY = "AIzaSyA_FQEAGDCgO3gr7oQ8iRdKQnu1LRFcQ7U";
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwc14Wxjq6CPa13zqFumXxT2IS8NU3dCwwFx3k2uJtl-fShC7FtN3kLAOK4bVFfjkHaoA/exec';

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
            "cU70uzPspQs", "iuUe86c7iXg",
            "4-YBvl_XFAc", "PwbT_68P46k"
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
    localStorage.removeItem('animasiEduRole'); // Menghapus sesi role admin dari browser
    document.getElementById('loginForm').reset();
    
    // Kembalikan form login ke mode siswa
    toggleAdminForm(false);
    
    document.getElementById('userProfile').style.display = 'none';
    document.getElementById('landingView').style.display = 'none';
    document.getElementById('galleryView').style.display = 'none';
    document.getElementById('adminView').style.display = 'none'; // Sembunyikan panel admin jika aktif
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

    const inputNamaVal = document.getElementById('inputNama').value.trim();

    // Check if logging in as Admin
    if (inputNamaVal.toLowerCase() === 'admin') {
        const inputPassword = prompt("Masukkan Password Admin:");
        if (!inputPassword) {
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
            return;
        }

        const hash = await sha256(inputPassword);
        const ADMIN_HASH = "6b373cbcfe0b13812cff943505c3cdc9ce5435bf80c61aa41c41f8efd56cbff1";

        if (hash !== ADMIN_HASH) {
            alert("Password admin salah!");
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
            return;
        }

        userData = {
            nama: "Admin",
            sekolah: "Panel Admin",
            kecamatan: "-",
            kabupaten: "-",
            kelas: "-"
        };
        localStorage.setItem('animasiEduUser', JSON.stringify(userData));
        localStorage.setItem('animasiEduRole', 'admin');
        
        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
        showAdminView();
        return;
    }

    // Simpan data pengguna
    userData = {
        nama: inputNamaVal,
        sekolah: document.getElementById('inputSekolah').value,
        kecamatan: document.getElementById('inputKecamatan').value,
        kabupaten: document.getElementById('inputKabupaten').value,
        kelas: document.getElementById('inputKelas').value
    };

    // Simpan ke Local Storage agar sesi login tidak hilang saat direfresh
    localStorage.setItem('animasiEduUser', JSON.stringify(userData));

    // Menggunakan SCRIPT_URL global di bagian atas script 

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
    document.getElementById('adminDropdownLink').style.display = 'none'; // Sembunyikan link admin untuk user biasa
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
    
    // Simpan ke database online
    recordWatchOnline(video);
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
// ==========================================
// CEK STATUS LOGIN SAAT HALAMAN DIMUAT
// ==========================================
window.onload = function() {
    const storedUser = localStorage.getItem('animasiEduUser');
    if (storedUser) {
        userData = JSON.parse(storedUser);
        const role = localStorage.getItem('animasiEduRole');
        
        if (role === 'admin') {
            showAdminView();
        } else {
            const namaDepan = userData.nama.split(' ')[0];
            greetingName.textContent = `Halo, ${namaDepan}!`;
            
            loginView.style.display = 'none';
            landingView.style.display = 'flex';
            document.getElementById('userProfile').style.display = 'block'; 
            document.getElementById('adminDropdownLink').style.display = 'none';
            document.getElementById('appFooter').style.display = 'block'; 
        }
    }
};

// ==========================================
// FITUR ONLINE TRACKING & ADMIN PANEL
// ==========================================
let adminRawData = { watches: [], logins: [] };

async function recordWatchOnline(video) {
    // 1. Simpan ke local storage (fallback / personal) dengan data detail siswa
    let localStats = JSON.parse(localStorage.getItem('animasiEduStats') || '[]');
    localStats.push({
        nama: userData.nama || 'Anonymous',
        sekolah: userData.sekolah || '-',
        kecamatan: userData.kecamatan || '-',
        kabupaten: userData.kabupaten || '-',
        kelas: userData.kelas || '-',
        videoId: video.id,
        title: video.title,
        category: video.category,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('animasiEduStats', JSON.stringify(localStats));

    // 2. Kirim secara online ke Google Sheets
    if (SCRIPT_URL && SCRIPT_URL !== 'URL_WEB_APP_ANDA_DISINI') {
        const watchPayload = {
            action: 'watch',
            nama: userData.nama || 'Anonymous',
            sekolah: userData.sekolah || '-',
            kecamatan: userData.kecamatan || '-',
            kabupaten: userData.kabupaten || '-',
            kelas: userData.kelas || '-',
            videoId: video.id,
            videoTitle: video.title,
            category: video.category
        };
        try {
            await fetch(SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(watchPayload)
            });
        } catch (error) {
            console.error('Error logging watch online:', error);
        }
    }
}

function showAdminView() {
    loginView.style.display = 'none';
    landingView.style.display = 'none';
    galleryView.style.display = 'none';
    document.getElementById('appFooter').style.display = 'block';
    
    // Tampilkan profile dropdown & link admin dropdown
    document.getElementById('userProfile').style.display = 'block';
    document.getElementById('adminDropdownLink').style.display = 'block';
    
    // Tampilkan adminView
    document.getElementById('adminView').style.display = 'flex';
    
    // Ambil data admin
    fetchAdminData();
}

function goToAdminPanel(event) {
    if(event) event.preventDefault();
    document.getElementById('profileDropdown').classList.remove('active');
    showAdminView();
}

async function fetchAdminData() {
    const btn = document.getElementById('btnRefreshAdmin');
    const originalText = btn.innerText;
    btn.innerText = "⏳ Memperbarui Data...";
    btn.disabled = true;

    // Menggunakan SCRIPT_URL global
    
    if (SCRIPT_URL && SCRIPT_URL !== 'URL_WEB_APP_ANDA_DISINI') {
        try {
            // Google Apps Script redirect handler (handled automatically by standard fetch)
            const response = await fetch(SCRIPT_URL);
            const data = await response.json();
            
            if (data && (data.watches || data.logins)) {
                adminRawData.watches = data.watches || [];
                adminRawData.logins = data.logins || [];
                renderAdminCharts(adminRawData);
                btn.innerText = originalText;
                btn.disabled = false;
                return;
            }
        } catch (error) {
            console.error('Error fetching online admin data:', error);
        }
    }

    // Fallback: Jika tidak terhubung internet, tampilkan data dummy edukatif/local data
    btn.innerText = "⚠️ Gunakan Data Cache / Local";
    setTimeout(() => {
        btn.innerText = originalText;
        btn.disabled = false;
    }, 1500);

    // Mock/Local fallback statistics agar admin panel tetap berfungsi demo
    let localStats = JSON.parse(localStorage.getItem('animasiEduStats') || '[]');
    
    // Daftar nama mock/demo agar bervariasi jika tidak terhubung database online
    const mockNames = ["Budi Santoso", "Siti Aminah", "Rian Pratama", "Lani Wijaya", "Rara Dewanti", "Adi Hidayat", "Dewi Lestari"];
    const mockClasses = ["Kelas 5A", "Kelas 5B", "Kelas 6A", "Kelas 4B"];
    const mockKabupatens = ["Madiun", "Ponorogo", "Nganjuk", "Magetan"];

    let fallbackWatches = localStats.map((w, index) => ({
        timestamp: w.timestamp,
        nama: (w.nama && w.nama !== 'Admin' && w.nama !== 'admin') ? w.nama : mockNames[index % mockNames.length],
        sekolah: w.sekolah || "SDN Ngadirejo 03",
        kecamatan: w.kecamatan || "-",
        kabupaten: w.kabupaten || mockKabupatens[index % mockKabupatens.length],
        kelas: w.kelas || mockClasses[index % mockClasses.length],
        videoId: w.videoId,
        videoTitle: w.title,
        category: w.category || "Cerita Madiun Kita"
    }));

    adminRawData.watches = fallbackWatches;
    
    // Generate unique logins list from watches
    const uniqueLogins = [];
    const seenUsers = new Set();
    fallbackWatches.forEach(w => {
        const key = `${w.nama}|${w.sekolah}|${w.kelas}`;
        if (!seenUsers.has(key)) {
            seenUsers.add(key);
            uniqueLogins.push({
                timestamp: w.timestamp,
                nama: w.nama,
                sekolah: w.sekolah,
                kecamatan: w.kecamatan,
                kabupaten: w.kabupaten,
                kelas: w.kelas
            });
        }
    });

    if (uniqueLogins.length === 0) {
        uniqueLogins.push({
            timestamp: new Date().toISOString(),
            nama: "Siswa Demo",
            sekolah: "SDN Ngadirejo 03",
            kecamatan: "-",
            kabupaten: "-",
            kelas: "Kelas 5A"
        });
    }
    adminRawData.logins = uniqueLogins;
    renderAdminCharts(adminRawData);
}

function renderAdminCharts(data) {
    const watches = data.watches || [];
    const logins = data.logins || [];

    // Total counts
    document.getElementById('adminTotalWatch').textContent = watches.length;
    
    // Unique users based on nama + sekolah + kelas
    const uniqueUsers = new Set();
    logins.forEach(l => uniqueUsers.add(`${l.nama}|${l.sekolah}|${l.kelas}`));
    watches.forEach(w => uniqueUsers.add(`${w.nama}|${w.sekolah}|${w.kelas}`));
    document.getElementById('adminTotalUsers').textContent = uniqueUsers.size || 1;

    // Kategori counts
    let madiunCount = 0;
    let sainsCount = 0;
    watches.forEach(w => {
        const cat = (w.category || '').toLowerCase();
        if (cat.includes('madiun') || cat.includes('cerita')) {
            madiunCount++;
        } else {
            sainsCount++;
        }
    });

    document.getElementById('adminTotalMadiun').textContent = madiunCount;
    document.getElementById('adminTotalSains').textContent = sainsCount;

    // RENDER BAR CHART (TOP 10 VIDEOS)
    const videoFreq = {};
    watches.forEach(w => {
        const title = w.videoTitle || 'Video';
        videoFreq[title] = (videoFreq[title] || 0) + 1;
    });

    const sortedVideos = Object.entries(videoFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const barChartContainer = document.getElementById('adminBarChart');
    if (sortedVideos.length === 0) {
        barChartContainer.innerHTML = '<div class="no-data-msg">Belum ada video yang ditonton siswa.</div>';
    } else {
        barChartContainer.innerHTML = '';
        const maxViews = sortedVideos[0][1];
        sortedVideos.forEach(([title, count]) => {
            const pct = (count / maxViews) * 100;
            const isSains = watches.find(w => w.videoTitle === title)?.category?.toLowerCase().includes('sain') ? 'sains-fill' : '';
            
            const barRow = document.createElement('div');
            barRow.className = 'bar-row';
            barRow.innerHTML = `
                <div class="bar-label" title="${title}">${title}</div>
                <div class="bar-wrapper">
                    <div class="bar-fill ${isSains}" style="width: ${pct}%"></div>
                </div>
                <div class="bar-value">${count}x</div>
            `;
            barChartContainer.appendChild(barRow);
        });
    }

    // RENDER PIE CHART (SVG Donut Chart) & Category Bars (Berdasarkan jumlah USER/SISWA unik)
    const madiunUsers = new Set();
    const sainsUsers = new Set();
    
    watches.forEach(w => {
        const userKey = `${w.nama || ''}|${w.sekolah || ''}|${w.kelas || ''}`;
        const cat = (w.category || '').toLowerCase();
        if (cat.includes('madiun') || cat.includes('cerita')) {
            madiunUsers.add(userKey);
        } else {
            sainsUsers.add(userKey);
        }
    });

    const madiunUserCount = madiunUsers.size;
    const sainsUserCount = sainsUsers.size;
    const totalActiveUsers = new Set([...madiunUsers, ...sainsUsers]).size;
    
    const madiunPct = totalActiveUsers > 0 ? Math.round((madiunUserCount / totalActiveUsers) * 100) : 0;
    const sainsPct = totalActiveUsers > 0 ? Math.round((sainsUserCount / totalActiveUsers) * 100) : 0;

    // Angka total siswa kecil di dalam lingkaran
    document.getElementById('adminPiePercentNum').textContent = totalActiveUsers;
    document.getElementById('adminPiePercentLbl').textContent = "Siswa";
    
    document.getElementById('madiunPct').textContent = `${madiunUserCount} Siswa (${madiunPct}%)`;
    document.getElementById('sainsPct').textContent = `${sainsUserCount} Siswa (${sainsPct}%)`;

    // Update Vertical progress bars (Bottom-to-Top) dengan jumlah siswa detail
    document.getElementById('madiunVerticalVal').innerHTML = `${madiunUserCount} Siswa <span style="font-size: 0.7rem; font-weight: 500; opacity: 0.8;">(${madiunPct}%)</span>`;
    document.getElementById('madiunVerticalFill').style.height = `${madiunPct}%`;
    document.getElementById('sainsVerticalVal').innerHTML = `${sainsUserCount} Siswa <span style="font-size: 0.7rem; font-weight: 500; opacity: 0.8;">(${sainsPct}%)</span>`;
    document.getElementById('sainsVerticalFill').style.height = `${sainsPct}%`;

    const madiunSegment = document.querySelector('.segment-madiun');
    const sainsSegment = document.querySelector('.segment-sains');

    if (madiunSegment && sainsSegment) {
        if (totalActiveUsers === 0) {
            madiunSegment.setAttribute('stroke-dasharray', '0 100');
            sainsSegment.setAttribute('stroke-dasharray', '0 100');
        } else {
            // Formula donut SVG: cx 21, cy 21, r 15.915 -> circumference = 100
            madiunSegment.setAttribute('stroke-dasharray', `${madiunPct} ${100 - madiunPct}`);
            madiunSegment.setAttribute('stroke-dashoffset', '25'); // start at top

            sainsSegment.setAttribute('stroke-dasharray', `${sainsPct} ${100 - sainsPct}`);
            sainsSegment.setAttribute('stroke-dashoffset', `${25 - madiunPct}`);
        }
    }

    // RENDER PIE CHART UNTUK TOP 10 VIDEOS
    const top10TotalViews = sortedVideos.reduce((sum, item) => sum + item[1], 0);
    renderTopVideosPie(sortedVideos, top10TotalViews);

    // RENDER TABLE
    renderAdminTableRows(watches);
}

function renderAdminTableRows(watchesList) {
    const tbody = document.getElementById('adminHistoryBody');
    tbody.innerHTML = '';

    if (watchesList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="no-data-msg">Tidak ada riwayat tontonan untuk ditampilkan.</td></tr>`;
        return;
    }

    // Ambil limit tampil yang dipilih
    const limitSelect = document.getElementById('adminHistoryLimit');
    const limitVal = limitSelect ? parseInt(limitSelect.value) : 100;

    // Sort watches by date descending dan ambil sesuai limit
    const sortedWatches = [...watchesList]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, limitVal);

    sortedWatches.forEach(w => {
        let dateStr = "Tonton";
        if (w.timestamp) {
            const date = new Date(w.timestamp);
            dateStr = date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
        
        const isMadiun = (w.category || '').toLowerCase().includes('madiun') || (w.category || '').toLowerCase().includes('cerita');
        const badgeClass = isMadiun ? 'status-madiun' : 'status-sains';
        const catLabel = isMadiun ? 'Madiun Kita' : 'Sains Harian';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><small>${dateStr}</small></td>
            <td><strong>${w.nama}</strong></td>
            <td><small>${w.kelas} - ${w.sekolah}</small></td>
            <td>${w.videoTitle}</td>
            <td><span class="status-badge ${badgeClass}">${catLabel}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function filterAdminHistoryTable() {
    const searchVal = document.getElementById('adminSearchHistory').value.toLowerCase().trim();
    if (!searchVal) {
        renderAdminTableRows(adminRawData.watches);
        return;
    }

    const filtered = adminRawData.watches.filter(w => {
        return (w.nama || '').toLowerCase().includes(searchVal) ||
               (w.sekolah || '').toLowerCase().includes(searchVal) ||
               (w.kelas || '').toLowerCase().includes(searchVal) ||
               (w.videoTitle || '').toLowerCase().includes(searchVal) ||
               (w.category || '').toLowerCase().includes(searchVal);
    });

    renderAdminTableRows(filtered);
}

function changeAdminHistoryLimit() {
    filterAdminHistoryTable();
}

// Modal Setup Guide
function openScriptGuide() {
    document.getElementById('scriptGuideModal').classList.add('active');
}

function closeScriptGuide() {
    document.getElementById('scriptGuideModal').classList.remove('active');
}

// Toggle Admin Login Form
function toggleAdminForm(show) {
    const studentContainer = document.getElementById('studentLoginContainer');
    const adminContainer = document.getElementById('adminLoginContainer');
    const toggleBtn = document.querySelector('.admin-toggle-btn');
    
    if (show) {
        studentContainer.style.display = 'none';
        adminContainer.style.display = 'block';
        toggleBtn.style.display = 'none';
        document.getElementById('adminPasswordInput').focus();
    } else {
        studentContainer.style.display = 'block';
        adminContainer.style.display = 'none';
        toggleBtn.style.display = 'flex';
        document.getElementById('adminPasswordInput').value = '';
    }
}

// Handle Admin Password Submission Form
async function handleAdminPasswordLogin(event) {
    event.preventDefault();
    const pwdInput = document.getElementById('adminPasswordInput');
    const submitBtn = event.target.querySelector('.btn-login');
    const originalText = submitBtn.innerText;
    
    submitBtn.innerText = "⏳ Memverifikasi...";
    submitBtn.disabled = true;

    const password = pwdInput.value;
    const hash = await sha256(password);
    const ADMIN_HASH = "6b373cbcfe0b13812cff943505c3cdc9ce5435bf80c61aa41c41f8efd56cbff1";

    if (hash === ADMIN_HASH) {
        userData = {
            nama: "Admin",
            sekolah: "Panel Admin",
            kecamatan: "-",
            kabupaten: "-",
            kelas: "-"
        };
        localStorage.setItem('animasiEduUser', JSON.stringify(userData));
        localStorage.setItem('animasiEduRole', 'admin');
        
        pwdInput.value = '';
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        
        // Reset form view state
        toggleAdminForm(false);
        
        showAdminView();
    } else {
        alert("Password admin salah!");
        pwdInput.value = '';
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        pwdInput.focus();
    }
}

// SHA-256 Hashing Helper (Hides password from Ctrl+U view-source)
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);                    
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

// Helper to shorten long video titles for legends
function shortenVideoTitle(title) {
    if (!title) return "";
    let clean = title;
    
    // Hapus instansi / sekolah / kecamatan / madiun yang berulang
    clean = clean.replace(/Kecamatan\s+[A-Za-z]+\s+Kabupaten\s+[A-Za-z]+/gi, "");
    clean = clean.replace(/Kecamatan\s+[A-Za-z]+/gi, "");
    clean = clean.replace(/Bersama\s+SDN\s+Ngadirejo\s+03/gi, "");
    clean = clean.replace(/Bersama\s+SDN\s+NGADIREJO\s+03/gi, "");
    
    // Hapus prefiks umum
    clean = clean.replace(/Animasi\s+Pembelajaran\s+/gi, "");
    clean = clean.replace(/Episode\s+(\d+)\s+Cerita\s+/gi, "Eps $1: ");
    clean = clean.replace(/Episode\s+(\d+)\s+/gi, "Eps $1: ");
    
    clean = clean.trim();
    
    // Batasi panjang agar fit di layout 2 kolom
    if (clean.length > 26) {
        clean = clean.substring(0, 24) + "...";
    }
    return clean;
}

// Render Donut Chart for Top 10 Videos
function renderTopVideosPie(sortedVideos, totalViews) {
    const svg = document.getElementById('topVideosPieChart');
    const legend = document.getElementById('topVideosPieLegend');
    const centerText = document.getElementById('topVideosPiePercentNum');

    // Reset old SVG segments (keep donut-hole and donut-ring)
    const oldSegments = svg.querySelectorAll('.donut-segment');
    oldSegments.forEach(s => s.remove());
    legend.innerHTML = '';

    centerText.textContent = totalViews;

    if (totalViews === 0 || sortedVideos.length === 0) {
        legend.innerHTML = '<div class="no-data-msg" style="grid-column: 1/-1;">Belum ada video yang ditonton.</div>';
        return;
    }

    // Colors palette for up to 10 videos
    const colors = [
        '#3b82f6', // blue
        '#10b981', // green
        '#8b5cf6', // purple
        '#f97316', // orange
        '#ec4899', // pink
        '#eab308', // yellow
        '#06b6d4', // cyan
        '#14b8a6', // teal
        '#f43f5e', // rose
        '#64748b'  // slate
    ];

    let accumulatedPercent = 0;
    sortedVideos.forEach(([title, count], index) => {
        const pct = (count / totalViews) * 100;
        const color = colors[index % colors.length];

        // Create circle slice
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('class', 'donut-segment');
        circle.setAttribute('cx', '21');
        circle.setAttribute('cy', '21');
        circle.setAttribute('r', '15.915');
        circle.setAttribute('fill', 'transparent');
        circle.setAttribute('stroke', color);
        circle.setAttribute('stroke-width', '5');
        circle.setAttribute('stroke-dasharray', `${pct} ${100 - pct}`);
        
        // Start offset rotation
        const offset = 25 - accumulatedPercent;
        circle.setAttribute('stroke-dashoffset', offset.toString());

        svg.appendChild(circle);

        // Singkat judul video untuk legenda agar rapi
        const shortTitle = shortenVideoTitle(title);

        // Add legend grid item
        const legendItem = document.createElement('div');
        legendItem.className = 'legend-item-small';
        legendItem.style.display = 'flex';
        legendItem.style.alignItems = 'center';
        legendItem.style.gap = '6px';
        legendItem.style.fontSize = '0.75rem';
        legendItem.style.fontWeight = '500';
        legendItem.style.color = 'var(--text-main)';
        
        legendItem.innerHTML = `
            <span class="dot" style="background-color: ${color}; width: 8px; height: 8px; display: inline-block; border-radius: 50%; flex-shrink: 0;"></span>
            <span class="legend-text" title="${title}" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; font-size: 0.75rem;">
                ${shortTitle} <strong>(${count}x)</strong>
            </span>
        `;
        legend.appendChild(legendItem);

        accumulatedPercent += pct;
    });
}
