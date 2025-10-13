document.addEventListener('DOMContentLoaded', () => {

    // --- SLIDE NAVIGATION ---
    const slide1 = document.getElementById('slide-1');
    const slide2 = document.getElementById('slide-2');
    const enterDashboardBtn = document.getElementById('enter-dashboard-btn');
    const backToWelcomeBtn = document.getElementById('back-to-welcome-btn');

    enterDashboardBtn.addEventListener('click', () => {
        slide1.classList.remove('active');
        slide2.classList.add('active');
        // Re-fetch weather when entering dashboard
        fetchWeather();
    });

    backToWelcomeBtn.addEventListener('click', () => {
        slide2.classList.remove('active');
        slide1.classList.add('active');
    });

    // --- NEW: TOAST NOTIFICATION FUNCTION ---
    const toastContainer = document.getElementById('toast-container');
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // --- SLIDE 1: WELCOME SCREEN SETUP ---
    const welcomeQuote = document.getElementById('welcome-quote');
    const welcomeTimeHour = document.getElementById('welcome-time-hour');
    const welcomeTimeMinute = document.getElementById('welcome-time-minute');
    const welcomeTimeSecond = document.getElementById('welcome-time-second');
    const welcomeTimeAmpm = document.getElementById('welcome-time-ampm');
    const welcomeImageUpload = document.getElementById('welcomeImageUpload');
    const welcomeImageDisplay = document.getElementById('welcome-image-display');
    const newOnlineImageBtn = document.getElementById('newOnlineImageBtn');
    const resetImageBtn = document.getElementById('resetImageBtn');

    // Local fallback study quotes (used if external API fails)
    const localQuotes = [
        "Life is a soup and i'm a Fork",
        "Success is peace of mind, which is a direct result of self-satisfaction in knowing you made the effort to become the best of which you are capable",
        "Don't expect anyone to check if you're okay - people are too busy watching. But remember, your strength will always speak louder than their silence.",
        "Sometimes nobody asks about your pain, and that's okay. The world may stay silent, but your soul knows how far you've come.",
        "Don't wait for others to care heal yourself, rise for yourself. The right ones will find you when you've already learned to stand tall.",
        "Life gets lighter when you stop expecting and start accepting: not everyone is meant to care, but you are always meant to grow.",
        "Success is getting what you want; happiness is wanting what you get.",
        "Don't watch the clock; do what it does. Keep going.",
        "Success is the sum of small efforts repeated day in and day out.",
        "Study while others are sleeping; work while others are loafing; prepare while others are playing.",
        "The expert in anything was once a beginner.",
        "Small daily improvements over time lead to stunning results.",
        "The more you practice, the better you get; the better you get, the more you practice.",
        "Push yourself, because no one else is going to do it for you.",
        "Don't limit your challenges. Challenge your limits.",
        "Discipline is choosing between what you want now and what you want most.",
        "The pain you feel today will be the strength you feel tomorrow.",
        "Study hard, for the well is deep, and our brains are shallow.",
        "Learn as if you will live forever. Live like you will die tomorrow."
    ];

    function setRandomQuote() {
        // Try external API first; fallback to local on any failure
        fetch('https://api.quotable.io/random?tags=inspirational|wisdom')
            .then(response => response.json())
            .then(data => {
                if (data && data.content) welcomeQuote.textContent = `"${data.content}"`;
                else throw new Error('No quote');
            }).catch(err => {
                const q = localQuotes[Math.floor(Math.random() * localQuotes.length)];
                welcomeQuote.textContent = `"${q}"`;
            });
    }
    setRandomQuote();

    // Allow clicking the quote to get another one
    welcomeQuote.style.cursor = 'pointer';
    welcomeQuote.addEventListener('click', () => setRandomQuote());

    // Update the enhanced clock on the welcome screen
    function updateWelcomeTime() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = String(hours % 12 || 12).padStart(2, '0'); // Convert to 12-hour format

        welcomeTimeHour.textContent = displayHours;
        welcomeTimeMinute.textContent = minutes;
        welcomeTimeSecond.textContent = seconds;
        welcomeTimeAmpm.textContent = ampm;
    }
    setInterval(updateWelcomeTime, 1000);
    updateWelcomeTime();

    // Welcome screen image management
    // Utility: create an optimized picsum URL with cache buster
    function picsumUrl(width = 600, height = 400) {
        return `https://picsum.photos/${width}/${height}?random=${Date.now()}`;
    }

    // Anime-focused online image sources (girls/boys studying or music)
    const animeImageSources = [
        { type: 'loremflickr', tags: 'anime,study' },
        { type: 'loremflickr', tags: 'anime,girl,study' },
        { type: 'loremflickr', tags: 'anime,boy,study' },
        { type: 'picsum' },
        { type: 'waifu' } // requires fetch to obtain actual image URL (returns JSON)
    ];

    // Return a random online image URL. If preferAnime is true, pick from anime sources first.
    async function getRandomOnlineImageUrl(preferAnime = true, width = 600, height = 400) {
        try {
            const sources = preferAnime ? animeImageSources : [{ type: 'picsum' }];
            const pick = sources[Math.floor(Math.random() * sources.length)];
            if (!pick) return picsumUrl(width, height);
            switch (pick.type) {
                case 'loremflickr':
                    // loremflickr returns an image directly for the tag path
                    return `https://loremflickr.com/${width}/${height}/${encodeURIComponent(pick.tags)}?lock=${Math.floor(Math.random() * 100000)}`;
                // case 'unsplash':
                //     // Unsplash Source returns a random image for the query
                //     return `https://source.unsplash.com/${width}x${height}/&sig=${Date.now()}`;
                case 'picsum':
                    return picsumUrl(width, height);
                case 'waifu':
                    // waifu.pics returns JSON like { url: '...' }
                    try {
                        const res = await fetch('https://api.waifu.pics/sfw/waifu');
                        if (res.ok) {
                            const j = await res.json();
                            if (j && j.url) return j.url;
                        }
                    } catch (e) {
                        console.warn('waifu.pics fetch failed', e);
                    }
                    // fallback
                     return picsumUrl(width, height);
                default:
                    return picsumUrl(width, height);
            }
        } catch (e) {
            console.error('getRandomOnlineImageUrl failed', e);
            return picsumUrl(width, height);
        }
    }

    function setWelcomeImageSrc(src) {
        welcomeImageDisplay.innerHTML = `<img src="${src}" alt="Welcome image">`;
    }

    async function renderWelcomeImage() {
        const savedImage = localStorage.getItem('welcomeImage');
        if (savedImage) {
            setWelcomeImageSrc(savedImage);
            // If user has uploaded an image, disable the online shuffle button
            if (newOnlineImageBtn) newOnlineImageBtn.disabled = true;
        } else {
            // Show a random online image until user uploads one
            const online = await getRandomOnlineImageUrl(true, 600, 400);
            setWelcomeImageSrc(online);
            if (newOnlineImageBtn) newOnlineImageBtn.disabled = false;
        }
    }

    // Fetch a new online image by replacing the <img> src with a new picsum URL
    async function fetchNewOnlineImage() {
        const url = await getRandomOnlineImageUrl(true, 600, 400);
        setWelcomeImageSrc(url);
        showToast('New online image loaded');
    }
    welcomeImageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                localStorage.setItem('welcomeImage', event.target.result);
                renderWelcomeImage();
                showToast('Welcome image uploaded!');
            }
            reader.readAsDataURL(file);
        }
    });
    // Wire new image and reset buttons
    if (newOnlineImageBtn) newOnlineImageBtn.addEventListener('click', fetchNewOnlineImage);
    if (resetImageBtn) resetImageBtn.addEventListener('click', () => {
        localStorage.removeItem('welcomeImage');
        renderWelcomeImage();
        showToast('Reset to online images');
    });

    renderWelcomeImage(); // Load image on start

    // --- SLIDE 2: DASHBOARD FEATURES ---

    // --- WEATHER & TIME WIDGET (Moved to Dashboard) ---
    // Note: '#weather-info' element was removed in favor of the enhanced weather card.
    const timeInfo = document.getElementById('time-info');
    // New weather elements
    const weatherIconEl = document.getElementById('weather-icon');
    const weatherTempEl = document.getElementById('weather-temp');
    const weatherCityEl = document.getElementById('weather-city');
    const weatherDescEl = document.getElementById('weather-desc');

    function updateDashboardTime() {
        const now = new Date();
        timeInfo.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    function fetchWeather() {
        // Try browser geolocation first
        function callOpenWeather(lat, lon) {
            const apiKey = 'b7c01f486ae6c9fa2e193e779018ab29'; // replace with your key if needed
            // show a temporary status in the city element
            weatherCityEl.textContent = 'Fetching weather...';
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
                .then(res => {
                    if (!res.ok) throw new Error('Weather API error');
                    return res.json();
                })
                .then(data => {
                    if (!data || !data.main) throw new Error('Invalid weather data');
                    // Populate enhanced weather card
                    weatherCityEl.textContent = data.name;
                    weatherTempEl.textContent = `${data.main.temp.toFixed(1)}°C`;
                    weatherDescEl.textContent = data.weather[0].description;
                    // Try to set an icon emoji based on weather id (simple mapping)
                    const id = data.weather[0].id;
                    let emoji = '🌤️';
                    if (id >= 200 && id < 600) emoji = '🌧️';
                    else if (id >= 600 && id < 700) emoji = '❄️';
                    else if (id >= 700 && id < 800) emoji = '🌫️';
                    else if (id === 800) emoji = '☀️';
                    else if (id > 800) emoji = '☁️';
                    weatherIconEl.textContent = emoji;
                    // clear any status
                    // weatherCityEl and others already set above
                }).catch(err => {
                    console.error('OpenWeather error', err);
                        weatherCityEl.textContent = 'Could not fetch weather.';
                });
        }

        if (navigator.geolocation) {
            const geoOptions = { timeout: 8000 };
            navigator.geolocation.getCurrentPosition(position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                callOpenWeather(lat, lon);
            }, err => {
                console.warn('Geolocation failed:', err);
                // Fallback to IP-based location lookup
                weatherCityEl.textContent = 'Location permission denied; using IP location...';
                fetch('https://ipapi.co/json/')
                    .then(res => res.json())
                    .then(loc => {
                        if (loc && loc.latitude && loc.longitude) {
                            callOpenWeather(loc.latitude, loc.longitude);
                        } else if (loc && loc.city) {
                            // If only city is available, call OpenWeather by city name
                            callOpenWeatherByCity(loc.city);
                        } else {
                            weatherCityEl.textContent = 'Could not determine location.';
                        }
                    }).catch(() => {
                        weatherCityEl.textContent = 'Could not determine location.';
                    });
            }, geoOptions);
        } else {
            // No geolocation support
            weatherCityEl.textContent = 'Geolocation not supported; using IP location...';
            fetch('https://ipapi.co/json/')
                .then(res => res.json())
                .then(loc => {
                    if (loc && loc.latitude && loc.longitude) {
                        callOpenWeather(loc.latitude, loc.longitude);
                    } else if (loc && loc.city) {
                        callOpenWeatherByCity(loc.city);
                    } else {
                        weatherCityEl.textContent = 'Could not determine location.';
                    }
                }).catch(() => {
                    weatherCityEl.textContent = 'Could not determine location.';
                });
        }

        function callOpenWeatherByCity(city) {
            const apiKey = 'b7c01f486ae6c9fa2e193e779018ab29';
            fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`)
                .then(res => {
                    if (!res.ok) throw new Error('Weather API error');
                    return res.json();
                })
                .then(data => {
                    if (!data || !data.main) throw new Error('Invalid weather data');
                    // populate enhanced weather UI similar to callOpenWeather
                    weatherCityEl.textContent = data.name;
                    weatherTempEl.textContent = `${data.main.temp.toFixed(1)}°C`;
                    weatherDescEl.textContent = data.weather[0].description;
                    const id = data.weather[0].id;
                    let emoji = '🌤️';
                    if (id >= 200 && id < 600) emoji = '🌧️';
                    else if (id >= 600 && id < 700) emoji = '❄️';
                    else if (id >= 700 && id < 800) emoji = '🌫️';
                    else if (id === 800) emoji = '☀️';
                    else if (id > 800) emoji = '☁️';
                    weatherIconEl.textContent = emoji;
                }).catch(err => {
                    console.error('OpenWeather (city) error', err);
                    weatherCityEl.textContent = 'Could not fetch weather.';
                });
        }
    }
    // Only call on slide 2 activation or initial load if slide 2 is default
    setInterval(updateDashboardTime, 1000);
    updateDashboardTime();


    // COUNTDOWN WIDGET
    const timerDiv = document.getElementById('timer');
    const examDateInput = document.getElementById('examDateInput');
    let countdownInterval;
    function startCountdown(targetDate) {
        if (countdownInterval) clearInterval(countdownInterval);
        if(!targetDate) { timerDiv.innerHTML = "Set a date!"; return; }
        countdownInterval = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate - now;
            if (distance < 0) {
                clearInterval(countdownInterval);
                timerDiv.innerHTML = "Good Luck!";
                return;
            }
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            timerDiv.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        }, 1000);
    }
    examDateInput.addEventListener('change', () => {
        const targetDate = new Date(examDateInput.value).getTime();
        localStorage.setItem('examDate', targetDate);
        startCountdown(targetDate);
        showToast('Countdown Updated!');
    });
    const savedExamDate = localStorage.getItem('examDate');
    if (savedExamDate) {
        examDateInput.value = new Date(parseInt(savedExamDate)).toISOString().slice(0, 16);
        startCountdown(parseInt(savedExamDate));
    } else {
        startCountdown(null);
    }

    // EVENTS WIDGET
    const eventList = document.getElementById('eventList');
    const eventInput = document.getElementById('eventInput');
    const eventDateInput = document.getElementById('eventDateInput');
    const addEventBtn = document.getElementById('addEventBtn');
    let events = JSON.parse(localStorage.getItem('events')) || [];
    function renderEvents() {
        eventList.innerHTML = '';
        events.sort((a,b) => new Date(a.date) - new Date(b.date)).forEach((event, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${event.name} - ${new Date(event.date).toLocaleDateString()}</span> <button class="delete-btn" data-index="${index}">X</button>`;
            eventList.appendChild(li);
        });
    }
    addEventBtn.addEventListener('click', () => {
        if (eventInput.value && eventDateInput.value) {
            events.push({ name: eventInput.value, date: eventDateInput.value });
            localStorage.setItem('events', JSON.stringify(events));
            renderEvents();
            eventInput.value = '';
            eventDateInput.value = '';
            showToast('Event Added!');
        }
    });
    eventList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = e.target.dataset.index;
            events.splice(index, 1);
            localStorage.setItem('events', JSON.stringify(events));
            renderEvents();
            showToast('Event Removed.');
        }
    });
    renderEvents();

    // STUDY TRACKER WIDGET
    let sessionStartTime, sessionInterval, isStudying = false;
    const startStopBtn = document.getElementById('startStopBtn');
    const sessionTimerDisplay = document.getElementById('sessionTimer');
    const sessionList = document.getElementById('sessionList');
    // Sessions: store with ISO date (timestamp) and duration. Keep only last 7 days in storage.
    let studySessions = JSON.parse(localStorage.getItem('studySessions')) || [];
    function pruneOldSessions() {
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        studySessions = studySessions.filter(s => {
            const ts = new Date(s.ts).getTime();
            return ts >= sevenDaysAgo;
        });
    }

    function renderSessions() {
        pruneOldSessions();
        localStorage.setItem('studySessions', JSON.stringify(studySessions));
        sessionList.innerHTML = '';
        // Show at most 5 most recent sessions
        studySessions.slice(-5).reverse().forEach(session => {
            const li = document.createElement('li');
            li.textContent = `${new Date(session.ts).toLocaleDateString()}: ${session.duration}`;
            sessionList.appendChild(li);
        });
    }
    startStopBtn.addEventListener('click', () => {
        isStudying = !isStudying;
        if (isStudying) {
            startStopBtn.textContent = 'Stop Studying';
            startStopBtn.style.background = 'var(--pink-accent)';
            sessionStartTime = new Date();
            sessionInterval = setInterval(() => {
                const elapsed = new Date(new Date() - sessionStartTime);
                sessionTimerDisplay.textContent = elapsed.toISOString().substr(11, 8);
            }, 1000);
        } else {
            startStopBtn.textContent = 'Start Studying';
            startStopBtn.style.background = ''; // Reset to CSS gradient
            clearInterval(sessionInterval);
            if(sessionTimerDisplay.textContent !== "00:00:00") {
                 studySessions.push({
                    ts: sessionStartTime.toISOString(),
                    duration: sessionTimerDisplay.textContent
                });
                // Prune and persist only last 7 days
                pruneOldSessions();
                localStorage.setItem('studySessions', JSON.stringify(studySessions));
                renderSessions();
                showToast('Study session saved!');
            }
            sessionTimerDisplay.textContent = '00:00:00';
        }
    });
    renderSessions();
    
    // NOTES WIDGET
    const notesArea = document.getElementById('notesArea');
    const saveNotesBtn = document.getElementById('saveNotesBtn');
    notesArea.value = localStorage.getItem('myNotes') || '';
    saveNotesBtn.addEventListener('click', () => {
        localStorage.setItem('myNotes', notesArea.value);
        showToast('Notes Saved!');
    });

    // --- MUSIC PLAYER WIDGET ---
    const musicFilesInput = document.getElementById('musicFilesInput');
    const playlistEl = document.getElementById('playlist');
    const playPauseBtn = document.getElementById('playPause');
    const prevBtn = document.getElementById('prevTrack');
    const nextBtn = document.getElementById('nextTrack');
    const musicVisualizer = document.getElementById('musicVisualizer');
    const musicTitleEl = musicVisualizer.querySelector('.music-title');

    let audio = new Audio();
    let tracks = []; // {name, url}
    let currentIndex = -1;
    let playlistVisible = false;

    // Preloaded sample tracks (public domain / sample links) - fallback if user doesn't load files
    const onlinePreloaded = [
       {
           name: 'Sample Track 1', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
       }
    ];

    // Try to load a local manifest file at /music/manifest.json which should be an array of filenames
    // Example manifest content: ["song1.mp3", "song2.mp3"]
    async function loadLocalMusicManifest() {
        try {
            // Try JSON manifest first
            let list = null;
            let res = await fetch('music/manifest.json');
            if (res.ok) {
                list = await res.json();
            } else {
                // Try JS manifest
                await new Promise((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'music/manifest.js';
                    s.onload = () => resolve();
                    s.onerror = () => resolve();
                    document.head.appendChild(s);
                });
                if (window.MUSIC_MANIFEST && Array.isArray(window.MUSIC_MANIFEST)) list = window.MUSIC_MANIFEST;
            }
            if (!list) throw new Error('No local manifest');
            if (Array.isArray(list) && list.length > 0) {
                // Map filenames to local URLs
                tracks = list.map(name => ({ name, url: `music/${name}` }));
                console.log('Loaded local music manifest with', tracks.length, 'tracks');
                return true;
            }
        } catch (e) {
            // ignore and fallback
            console.info('No local music manifest found, using online samples');
        }
        // fallback to online
        tracks = onlinePreloaded.slice();
        return false;
    }

    // initialize tracks (attempt local then fallback)
    let _initLocalMusic = loadLocalMusicManifest().then(() => {
        // If playlist is visible at start, render; otherwise keep hidden until visualizer clicked
        renderPlaylist();
    });

    function renderPlaylist() {
        if (!playlistVisible) return; // don't render if playlist is hidden
        // replace contents without animation
        const frag = document.createDocumentFragment();
        tracks.forEach((t, i) => {
            const div = document.createElement('div');
            div.className = 'track' + (i === currentIndex ? ' active' : '');
            div.textContent = t.name;
            div.addEventListener('click', () => {
                playTrack(i);
            });
            frag.appendChild(div);
        });
        playlistEl.innerHTML = '';
        playlistEl.appendChild(frag);
    }

    function playTrack(index) {
        if (index < 0 || index >= tracks.length) return;
        currentIndex = index;
        audio.src = tracks[index].url;
        audio.play();
        playPauseBtn.textContent = 'Pause';
        renderPlaylist();
        musicVisualizer.classList.add('playing');
        // set title overlay and marquee
        const title = tracks[index].name || `Track ${index+1}`;
        setMusicTitle(title, true);
    }

    playPauseBtn.addEventListener('click', () => {
        if (!audio.src) {
            if (tracks.length) playTrack(0);
            return;
        }
        if (audio.paused) {
            audio.play();
            playPauseBtn.textContent = 'Pause';
            musicVisualizer.classList.add('playing');
            // show title if currentIndex set
            if (currentIndex >= 0) setMusicTitle(tracks[currentIndex].name, true);
        } else {
            audio.pause();
            playPauseBtn.textContent = 'Play';
            musicVisualizer.classList.remove('playing');
            setMusicTitle('', false);
        }
    });

    prevBtn.addEventListener('click', () => {
        if (tracks.length === 0) return;
        const idx = (currentIndex <= 0) ? tracks.length - 1 : currentIndex - 1;
        playTrack(idx);
    });
    nextBtn.addEventListener('click', () => {
        if (tracks.length === 0) return;
        const idx = (currentIndex + 1) % tracks.length;
        playTrack(idx);
    });

    // Handle file selection (multiple). We create object URLs for playback.
    musicFilesInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files).filter(f => f.type.startsWith('audio'));
        if (files.length === 0) return;
        // Append new tracks (do not remove preloaded unless user wants)
        const newTracks = files.map(f => ({ name: f.name, url: URL.createObjectURL(f) }));
        tracks = tracks.concat(newTracks);
        currentIndex = (currentIndex === -1 && tracks.length) ? 0 : currentIndex;
        renderPlaylist();
        showToast(`${newTracks.length} tracks added`);
    });

    // When audio ends, go to next track
    audio.addEventListener('ended', () => {
        nextBtn.click();
    });

    // When playback is paused/playing via other means, update visualizer
    audio.addEventListener('play', () => {
        musicVisualizer.classList.add('playing');
        if (currentIndex >= 0) setMusicTitle(tracks[currentIndex].name, true);
    });
    audio.addEventListener('pause', () => {
        musicVisualizer.classList.remove('playing');
        // keep title visible but stop marquee
        setMusicTitle((currentIndex >= 0) ? tracks[currentIndex].name : '', false);
    });

    function setMusicTitle(title, playing) {
        if (!musicTitleEl) return;
        if (!title) { musicTitleEl.classList.add('hidden'); musicTitleEl.innerHTML = ''; return; }
        musicTitleEl.classList.remove('hidden');
        // if title fits, just set text, otherwise wrap in marquee span
        if (title.length <= 24) {
            musicTitleEl.innerHTML = `<span class="plain">${escapeHtml(title)}</span>`;
        } else {
            musicTitleEl.innerHTML = `<span class="marquee">${escapeHtml(title)}&nbsp;&nbsp;&nbsp;${escapeHtml(title)}</span>`;
        }
        if (playing) musicVisualizer.classList.add('playing'); else musicVisualizer.classList.remove('playing');
    }

    function escapeHtml(text) {
        return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    // Simple visualizer animation toggle
    // CSS class .playing can animate the small pseudo-element; see CSS
    // Toggle playlist visibility when the visualizer is clicked
    musicVisualizer.addEventListener('click', () => {
        playlistVisible = !playlistVisible;
        if (playlistVisible) playlistEl.classList.add('visible'); else playlistEl.classList.remove('visible');
        renderPlaylist();
    });


});
