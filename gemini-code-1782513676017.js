// Safe Global App Tracking Scope
const STATE = {
    songs: [],
    albums: [],
    writings: [],
    isOwner: false,
    currentTheme: 'gradient-theme'
};

// UPDATED SECURITY PASSKEY
const SECURE_HASH = "123321abccba";

const DEFAULT_WRITINGS = [
    { id: "seed-w1", title: "The Cadence of Dynamic Suspense Architecture", category: "Writing Tips", content: "High-tier prose relies heavily on structural sentence variety. Combine minimalist declarations with flowing descriptive phrases. Short statements demand focus. Long clauses build contextual rhythm.", date: Date.now() },
    { id: "seed-w2", title: "Echoes of the Cobalt Spire", category: "Stories", content: "The atmospheric haze hung low over the synthetic grid. Neon signals flickered, shifting through various stages of degradation. In the center stood the spire—a silent monolith anchoring the city’s digital collective.", date: Date.now() - 5000 },
    { id: "seed-w3", title: "Navigating Independent Novel Publishing Metrics", category: "Book Guidance", content: "Successful production requires looking past creative choices and focusing on logistical realities. Standardize document pacing profiles, audit paragraph depth consistently.", date: Date.now() - 10000 }
];

const DEFAULT_SONGS = [
    { id: "s-1", title: "Midnight Resonance", lyrics: "Starlight reflecting off the glass architecture...\nWe trace the lines of digital frequencies.\nLost in the rhythm of the neon sky.", albumId: "a-1", date: Date.now() },
    { id: "s-2", title: "Cybernetic Waltz", lyrics: "Mechanical hearts beating in synchronization...\nA symphony of automated loops and patterns.", albumId: "a-1", date: Date.now() - 1000 },
    { id: "s-3", title: "Prismatic Horizon", lyrics: "Pink clouds dissolving into deep blue fields.\nShifting colors on an infinite viewport.", albumId: "", date: Date.now() - 2000 }
];

const DEFAULT_ALBUMS = [
    { id: "a-1", title: "Synthetic Synapses", cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=600&auto=format&fit=crop", date: Date.now() }
];

// Fallback Data Loader Engine
function initLocalStorage() {
    try {
        if (!localStorage.getItem('zv_songs')) localStorage.setItem('zv_songs', JSON.stringify(DEFAULT_SONGS));
        if (!localStorage.getItem('zv_albums')) localStorage.setItem('zv_albums', JSON.stringify(DEFAULT_ALBUMS));
        if (!localStorage.getItem('zv_writings')) localStorage.setItem('zv_writings', JSON.stringify(DEFAULT_WRITINGS));
        
        STATE.songs = JSON.parse(localStorage.getItem('zv_songs')) || [];
        STATE.albums = JSON.parse(localStorage.getItem('zv_albums')) || [];
        STATE.writings = JSON.parse(localStorage.getItem('zv_writings')) || [];
        STATE.isOwner = localStorage.getItem('zv_is_owner') === 'true';
        STATE.currentTheme = localStorage.getItem('zv_theme') || 'gradient-theme';
    } catch (e) {
        console.error("Storage Initialization Failure", e);
        STATE.songs = DEFAULT_SONGS;
        STATE.albums = DEFAULT_ALBUMS;
        STATE.writings = DEFAULT_WRITINGS;
    }
}

function syncStorage(key) {
    try {
        if (key === 'songs') localStorage.setItem('zv_songs', JSON.stringify(STATE.songs));
        if (key === 'albums') localStorage.setItem('zv_albums', JSON.stringify(STATE.albums));
        if (key === 'writings') localStorage.setItem('zv_writings', JSON.stringify(STATE.writings));
    } catch(e) {
        console.error("Write syncing stalled.", e);
    }
    updateDashboardStats();
}

// Master Orchestration Block
document.addEventListener("DOMContentLoaded", () => {
    initLocalStorage();
    applyTheme();
    setupNavigation();
    setupAuthLogic();
    setupDashboardActions();
    setupSearchEngine();
    setupEduTabs();
    setupModalDismissal();
    setupThemeToggleListener();
    
    // Initial UI generation pipeline
    renderFrontendModules();
    evaluateOwnerStateUI();
});

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-message ${type === 'error' ? 'toast-error' : type === 'success' ? 'toast-success' : ''}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function applyTheme() {
    const body = document.body;
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;
    
    if (STATE.currentTheme === 'dark-theme-mode') {
        body.classList.remove('gradient-theme');
        body.classList.add('dark-theme-mode');
        toggleBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i>';
    } else {
        body.classList.remove('dark-theme-mode');
        body.classList.add('gradient-theme');
        toggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

function setupThemeToggleListener() {
    const toggleBtn = document.getElementById('theme-toggle');
    if(toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            STATE.currentTheme = STATE.currentTheme === 'gradient-theme' ? 'dark-theme-mode' : 'gradient-theme';
            localStorage.setItem('zv_theme', STATE.currentTheme);
            applyTheme();
        });
    }
}

function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            if (targetId === 'dashboard-view' && !STATE.isOwner) {
                showToast("Access Denied: Owner profile credentials required.", "error");
                switchView('auth-view');
                return;
            }
            switchView(targetId);
        });
    });
}

function switchView(targetViewId) {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.add('hidden');
    });
    const activeSection = document.getElementById(targetViewId);
    if (activeSection) activeSection.classList.remove('hidden');
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-target') === targetViewId) link.classList.add('active');
    });

    const searchBar = document.getElementById('global-search-bar');
    if (searchBar) {
        if (['auth-view', 'dashboard-view', 'education-view'].includes(targetViewId)) {
            searchBar.classList.add('hidden');
        } else {
            searchBar.classList.remove('hidden');
        }
    }
}

function setupAuthLogic() {
    const form = document.getElementById('login-form');
    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputPass = document.getElementById('password-input').value;
            if (inputPass === SECURE_HASH) {
                STATE.isOwner = true;
                localStorage.setItem('zv_is_owner', 'true');
                showToast("Identity Confirmed. Access granted.", "success");
                evaluateOwnerStateUI();
                switchView('dashboard-view');
                form.reset();
            } else {
                showToast("Invalid security sequence key.", "error");
            }
        });
    }

    const logout = document.getElementById('logout-btn');
    if(logout) {
        logout.addEventListener('click', () => {
            STATE.isOwner = false;
            localStorage.setItem('zv_is_owner', 'false');
            showToast("Session disconnected securely.", "info");
            evaluateOwnerStateUI();
            switchView('home-view');
        });
    }
}

function evaluateOwnerStateUI() {
    const adminLink = document.getElementById('nav-admin-link');
    const logoutBtn = document.getElementById('logout-btn');
    if (!adminLink) return;

    if (STATE.isOwner) {
        adminLink.setAttribute('data-target', 'dashboard-view');
        adminLink.innerHTML = '<i class="fa-solid fa-chart-pie"></i> Dashboard';
        adminLink.classList.add('auth-active');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        updateDashboardStats();
        populateLedgers();
        populateAlbumDropdown();
    } else {
        adminLink.setAttribute('data-target', 'auth-view');
        adminLink.innerHTML = '<i class="fa-solid fa-user-gear"></i> Owner Portal';
        adminLink.classList.remove('auth-active');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }
}

function renderFrontendModules(filterQuery = '') {
    const q = filterQuery.toLowerCase().trim();
    const sMatches = STATE.songs.filter(s => s.title.toLowerCase().includes(q) || s.lyrics.toLowerCase().includes(q));
    const aMatches = STATE.albums.filter(a => a.title.toLowerCase().includes(q));
    const wMatches = STATE.writings.filter(w => w.title.toLowerCase().includes(q) || w.content.toLowerCase().includes(q));

    const recentGrid = document.getElementById('recent-grid');
    if(recentGrid) {
        recentGrid.innerHTML = '';
        const stream = [...STATE.songs.map(s=>({...s,type:'song'})), ...STATE.albums.map(a=>({...a,type:'album'}))]
            .sort((a,b)=>b.date - a.date).slice(0,4);
            
        if(stream.length === 0) {
            recentGrid.innerHTML = '<p class="empty-state">No dynamic entities deployed yet.</p>';
        } else {
            stream.forEach(item => {
                const card = document.createElement('div');
                if(item.type === 'song') {
                    card.className = 'glass-card track-row';
                    card.innerHTML = `<div class="track-meta-left"><i class="fa-solid fa-music track-icon-playback"></i><div><h4>${escapeHTML(item.title)}</h4><span>Track Asset</span></div></div><span class="lyrics-action-lbl">Lyrics <i class="fa-solid fa-chevron-right"></i></span>`;
                    card.addEventListener('click', () => openLyricsModal(item.id));
                } else {
                    card.className = 'glass-card album-card';
                    card.innerHTML = `<div class="album-art-wrap"><img src="${escapeHTML(item.cover)}" alt="Art"></div><h4>${escapeHTML(item.title)}</h4><span>Studio Album</span>`;
                    card.addEventListener('click', () => openAlbumModal(item.id));
                }
                recentGrid.appendChild(card);
            });
        }
    }

    const albumsGrid = document.getElementById('albums-grid');
    if(albumsGrid) {
        albumsGrid.innerHTML = '';
        if(aMatches.length === 0) {
            albumsGrid.innerHTML = '<p class="empty-state">No matching structural containers found.</p>';
        } else {
            aMatches.forEach(album => {
                const el = document.createElement('div');
                el.className = 'glass-card album-card';
                el.innerHTML = `<div class="album-art-wrap"><img src="${escapeHTML(album.cover)}" alt="Art"></div><h4>${escapeHTML(album.title)}</h4><span>Original Production</span>`;
                el.addEventListener('click', () => openAlbumModal(album.id));
                albumsGrid.appendChild(el);
            });
        }
    }

    const tracksContainer = document.getElementById('tracks-list-container');
    if(tracksContainer) {
        tracksContainer.innerHTML = '';
        if(sMatches.length === 0) {
            tracksContainer.innerHTML = '<p class="empty-state">No matching recorded master tracks available.</p>';
        } else {
            sMatches.forEach(song => {
                const parentAlb = STATE.albums.find(a => a.id === song.albumId);
                const row = document.createElement('div');
                row.className = 'track-row';
                row.innerHTML = `<div class="track-meta-left"><i class="fa-solid fa-play track-icon-playback"></i><div><h4>${escapeHTML(song.title)}</h4><span>${escapeHTML(parentAlb ? parentAlb.title : 'Single Track')}</span></div></div><span class="lyrics-action-lbl"><i class="fa-solid fa-quote-left"></i> View Lyrics</span>`;
                row.addEventListener('click', () => openLyricsModal(song.id));
                tracksContainer.appendChild(row);
            });
        }
    }

    const writingGrid = document.getElementById('writing-grid');
    if(writingGrid) {
        writingGrid.innerHTML = '';
        if(wMatches.length === 0) {
            writingGrid.innerHTML = '<p class="empty-state">Writing track matches catalog empty.</p>';
        } else {
            wMatches.forEach(w => {
                const el = document.createElement('div');
                el.className = 'glass-card writing-item-card';
                el.innerHTML = `<div><span class="cat-badge">${escapeHTML(w.category)}</span><h3>${escapeHTML(w.title)}</h3><p>${escapeHTML(w.content)}</p></div><div class="writing-author-sig">Authored Spec Profile &bull; Zaad</div>`;
                writingGrid.appendChild(el);
            });
        }
    }
}

function setupSearchEngine() {
    const input = document.getElementById('global-search');
    if(input) {
        input.addEventListener('input', (e) => {
            renderFrontendModules(e.target.value);
        });
    }
}

function setupEduTabs() {
    document.querySelectorAll('.edu-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.edu-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const target = btn.getAttribute('data-edu');
            if(target === 'color') {
                document.getElementById('color-science-content').classList.remove('hidden');
                document.getElementById('art-history-content').classList.add('hidden');
            } else {
                document.getElementById('color-science-content').classList.add('hidden');
                document.getElementById('art-history-content').classList.remove('hidden');
            }
        });
    });
}

function openLyricsModal(songId) {
    const song = STATE.songs.find(s => s.id === songId);
    if (!song) return;
    const t = document.getElementById('modal-song-title');
    const l = document.getElementById('modal-song-lyrics');
    if (t && l) {
        t.innerText = song.title;
        l.innerText = song.lyrics;
        document.getElementById('lyrics-modal').classList.remove('hidden');
    }
}

function openAlbumModal(albumId) {
    const album = STATE.albums.find(a => a.id === albumId);
    if (!album) return;
    
    document.getElementById('modal-album-title').innerText = album.title;
    document.getElementById('modal-album-img').src = album.cover;
    
    const children = STATE.songs.filter(s => s.albumId === albumId);
    document.getElementById('modal-album-count').innerText = children.length;
    
    const box = document.getElementById('modal-album-tracks-list');
    box.innerHTML = '';
    if(children.length === 0) {
        box.innerHTML = '<p class="empty-state">No track variables assigned inside this module.</p>';
    } else {
        children.forEach((song, i) => {
            const row = document.createElement('div');
            row.className = 'inner-modal-trackrow';
            row.innerHTML = `<span><strong>${i+1}.</strong> ${escapeHTML(song.title)}</span><span class="lyrics-action-lbl">Lyrics</span>`;
            row.addEventListener('click', (e) => {
                e.stopPropagation();
                document.getElementById('album-modal').classList.add('hidden');
                openLyricsModal(song.id);
            });
            box.appendChild(row);
        });
    }
    document.getElementById('album-modal').classList.remove('hidden');
}

function setupModalDismissal() {
    ['close-lyrics-modal', 'close-album-modal'].forEach(id => {
        const btn = document.getElementById(id);
        if(btn) {
            btn.addEventListener('click', () => {
                document.getElementById('lyrics-modal').classList.add('hidden');
                document.getElementById('album-modal').classList.add('hidden');
            });
        }
    });
    window.addEventListener('click', (e) => {
        if(e.target.classList.contains('modal-overlay')) {
            e.target.classList.add('hidden');
        }
    });
}

function setupDashboardActions() {
    const fSong = document.getElementById('add-song-form');
    if(fSong) {
        fSong.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('song-title-input').value.trim();
            const albumId = document.getElementById('song-album-select').value;
            const lyrics = document.getElementById('song-lyrics-input').value.trim();
            
            if(albumId && STATE.songs.filter(s=>s.albumId === albumId).length >= 15) {
                showToast("Action Aborted: Targeted compilation is at capacity (15 Max).", "error");
                return;
            }
            
            STATE.songs.unshift({ id: 's-'+Date.now(), title, albumId, lyrics, date: Date.now() });
            syncStorage('songs');
            showToast(`Track "${title}" committed successfully.`, "success");
            fSong.reset();
            syncDashboardViewports();
        });
    }

    const fAlbum = document.getElementById('create-album-form');
    if(fAlbum) {
        fAlbum.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('album-title-input').value.trim();
            const cover = document.getElementById('album-cover-input').value.trim();
            
            STATE.albums.unshift({ id: 'a-'+Date.now(), title, cover, date: Date.now() });
            syncStorage('albums');
            showToast(`Album compilation initialized.`, "success");
            fAlbum.reset();
            syncDashboardViewports();
        });
    }

    const fWriting = document.getElementById('add-writing-form');
    if(fWriting) {
        fWriting.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('writing-title-input').value.trim();
            const category = document.getElementById('writing-category-select').value;
            const content = document.getElementById('writing-content-input').value.trim();
            
            STATE.writings.unshift({ id: 'w-'+Date.now(), title, category, content, date: Date.now() });
            syncStorage('writings');
            showToast("Literary piece broadcast live.", "success");
            fWriting.reset();
            syncDashboardViewports();
        });
    }
}

function syncDashboardViewports() {
    updateDashboardStats();
    populateLedgers();
    populateAlbumDropdown();
    renderFrontendModules();
}

function updateDashboardStats() {
    const s = document.getElementById('stat-songs');
    const a = document.getElementById('stat-albums');
    const w = document.getElementById('stat-writings');
    if(s) s.innerText = STATE.songs.length;
    if(a) a.innerText = STATE.albums.length;
    if(w) w.innerText = STATE.writings.length;
}

function populateAlbumDropdown() {
    const sel = document.getElementById('song-album-select');
    if(!sel) return;
    sel.innerHTML = '<option value="">Single Release (No Album)</option>';
    STATE.albums.forEach(a => {
        sel.innerHTML += `<option value="${a.id}">${escapeHTML(a.title)}</option>`;
    });
}

function populateLedgers() {
    const ls = document.getElementById('ledger-songs');
    const la = document.getElementById('ledger-albums');
    const lw = document.getElementById('ledger-writings');
    
    if(ls) {
        ls.innerHTML = '';
        STATE.songs.forEach(s => {
            const li = document.createElement('li');
            li.className = 'ledger-item';
            li.innerHTML = `<span>${escapeHTML(s.title)}</span><button class="delete-ledger-btn"><i class="fa-solid fa-trash-can"></i></button>`;
            li.querySelector('.delete-ledger-btn').addEventListener('click', () => deleteEntity('songs', s.id, s.title));
            ls.appendChild(li);
        });
    }
    if(la) {
        la.innerHTML = '';
        STATE.albums.forEach(a => {
            const li = document.createElement('li');
            li.className = 'ledger-item';
            li.innerHTML = `<span>${escapeHTML(a.title)}</span><button class="delete-ledger-btn"><i class="fa-solid fa-trash-can"></i></button>`;
            li.querySelector('.delete-ledger-btn').addEventListener('click', () => deleteEntity('albums', a.id, a.title));
            la.appendChild(li);
        });
    }
    if(lw) {
        lw.innerHTML = '';
        STATE.writings.forEach(w => {
            const li = document.createElement('li');
            li.className = 'ledger-item';
            li.innerHTML = `<span>${escapeHTML(w.title)}</span><button class="delete-ledger-btn"><i class="fa-solid fa-trash-can"></i></button>`;
            li.querySelector('.delete-ledger-btn').addEventListener('click', () => deleteEntity('writings', w.id, w.title));
            lw.appendChild(li);
        });
    }
}

function deleteEntity(type, id, name) {
    if(!confirm(`Purge "${name}" permanently?`)) return;
    if(type === 'songs') STATE.songs = STATE.songs.filter(s=>s.id !== id);
    if(type === 'writings') STATE.writings = STATE.writings.filter(w=>w.id !== id);
    if(type === 'albums') {
        STATE.albums = STATE.albums.filter(a=>a.id !== id);
        STATE.songs.forEach(s => { if(s.albumId === id) s.albumId = ''; });
        syncStorage('songs');
    }
    syncStorage(type);
    showToast("Item purged completely.", "info");
    syncDashboardViewports();
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t] || t));
}