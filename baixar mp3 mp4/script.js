// =========================================================
// W4LK3R_APPS // ENGINE COMPLETA (MODAL + CONTADOR + DOWNLOAD)
// =========================================================

const defaultApps = [
    {
        id: 1,
        name: "WALKER SOUND STUDIO",
        tag: "WSS",
        platform: "windows",
        ext: ".EXE",
        version: "v4.2.0",
        size: "84.5 MB",
        downloads: 1420,
        desc: "Sintetizador de áudio e equalizador espacial inspirado nas batidas de Faded e Alone.",
        fileUrl: "https://exemplo.com"
    },
    {
        id: 2,
        name: "DRONE LAUNCHER PRO",
        tag: "DLP",
        platform: "android",
        ext: ".APK",
        version: "v2.8.1",
        size: "32.0 MB",
        downloads: 3890,
        desc: "Interface futurista estilo cyberpunk para personalizar ícones, widgets e sons do seu Android.",
        fileUrl: "https://exemplo.com"
    },
    {
        id: 3,
        name: "W4LK3R VPN SHIELD",
        tag: "VPN",
        platform: "android",
        ext: ".APK",
        version: "v5.0.4",
        size: "18.2 MB",
        downloads: 945,
        desc: "Conexão criptografada de alta velocidade com servidores anônimos ao redor do mundo.",
        fileUrl: "https://exemplo.com"
    },
    {
        id: 4,
        name: "AVATAR CREATOR X",
        tag: "ACX",
        platform: "ios",
        ext: ".IPA",
        version: "v1.9.0",
        size: "65.1 MB",
        downloads: 612,
        desc: "Crie sua identidade visual Walker com máscaras neon, efeitos glitch e filtros exclusivos.",
        fileUrl: "https://exemplo.com"
    },
    {
        id: 5,
        name: "WALKER SEARCH",
        tag: "WS",
        platform: "ios",
        ext: ".APK",
        version: "v1.9.0",
        size: "12.1 MB",
        downloads: 612,
        desc: "walker search é um app de pesquisas do walker word.",
        fileUrl: "https://o448786-creator.github.io/WALKER-SEARCH/"
    },
    {
        id: 6,
        name: "WALKER SEARCH",
        tag: "WS",
        platform: "android",
        ext: ".APK",
        version: "v1.9.0",
        size: "12.1 MB",
        downloads: 612,
        desc: "walker search é um app de pesquisas do walker word.",
        fileUrl: "https://o448786-creator.github.io/WALKER-SEARCH/"
    }
];

// Carrega banco de dados salvo no dispositivo
let appsDatabase = JSON.parse(localStorage.getItem('walker_apps_v2')) || defaultApps;
let currentPlatform = 'all';
let isDownloading = false;

// Salva alterações no navegador
function saveDatabase() {
    localStorage.setItem('walker_apps_v2', JSON.stringify(appsDatabase));
}

// Renderiza os cards na tela
function renderApps(appsList) {
    const grid = document.getElementById('appsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (appsList.length === 0) {
        grid.innerHTML = `
            <div style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 30px; border: 1px dashed #252833; border-radius: 8px;">
                [!] NENHUM PACOTE ENCONTRADO PARA ESTE FILTRO.
            </div>`;
        return;
    }

    appsList.forEach(app => {
        const card = document.createElement('div');
        card.className = 'app-card';
        card.innerHTML = `
            <div>
                <div class="app-header">
                    <div class="app-icon">${app.tag}</div>
                    <div class="app-info">
                        <h3>${app.name}</h3>
                        <div class="app-meta">
                            <span>${app.platform.toUpperCase()} (${app.ext})</span> • ${app.version} • ${app.size}
                        </div>
                        <div class="download-badge">↓ ${app.downloads.toLocaleString('pt-BR')} downloads</div>
                    </div>
                </div>
                <p class="app-desc">${app.desc}</p>
            </div>
            <button class="download-app-btn" onclick="initiateDownload(${app.id})">
                BAIXAR PACOTE
            </button>
        `;
        grid.appendChild(card);
    });
}

// Filtro de Plataforma
function setPlatform(platform, btnElement) {
    currentPlatform = platform;
    document.querySelectorAll('.platform-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    filterApps();
}

// Filtro de Busca + Plataforma
function filterApps() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    const filtered = appsDatabase.filter(app => {
        const matchesPlatform = currentPlatform === 'all' || app.platform === currentPlatform;
        const matchesText = 
            app.name.toLowerCase().includes(query) || 
            app.desc.toLowerCase().includes(query) ||
            app.tag.toLowerCase().includes(query);
        return matchesPlatform && matchesText;
    });
    renderApps(filtered);
}

// Processo de Download + Incremento do Contador
function initiateDownload(appId) {
    if (isDownloading) return;

    const appIndex = appsDatabase.findIndex(item => item.id === appId);
    if (appIndex === -1) return;

    const app = appsDatabase[appIndex];
    const statusText = document.getElementById('statusText');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');

    isDownloading = true;
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    statusText.style.color = 'var(--neon-blue)';
    statusText.innerText = `> VERIFICANDO INTEGRIDADE: ${app.name}${app.ext}...`;

    let progress = 0;
    const interval = setInterval(() => {
        progress += 20;
        progressBar.style.width = `${progress}%`;

        if (progress === 40) {
            statusText.innerText = `> DESCRIPTOGRAFANDO PACOTE (${app.size})...`;
        } else if (progress === 80) {
            statusText.innerText = `> PREPARANDO TRANSFERÊNCIA PARA O DISPOSITIVO...`;
        } else if (progress >= 100) {
            clearInterval(interval);
            isDownloading = false;

            // Atualiza o contador de downloads e salva
            appsDatabase[appIndex].downloads += 1;
            saveDatabase();
            filterApps(); // Atualiza o número na tela

            statusText.style.color = 'var(--success-green)';
            statusText.innerHTML = `> DOWNLOAD INICIADO: <strong>${app.name}${app.ext}</strong>! 
                <a href="${app.fileUrl}" target="_blank" download="${app.name}${app.ext}" style="color: #fff; text-decoration: underline; margin-left: 6px;">
                    [Link Direto]
                </a>`;

            triggerBrowserDownload(app.fileUrl, `${app.name}${app.ext}`);
        }
    }, 250);
}

// Dispara o download no celular ou computador
function triggerBrowserDownload(url, filename) {
    if (!url || url.includes('exemplo.com')) {
        console.warn(`[W4LK3R_STORE] Link de demonstração: ${url}. Cadastre um link real para baixar o arquivo.`);
        return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Controles do Modal de Cadastro
function openModal() {
    document.getElementById('appModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('appModal').style.display = 'none';
}

function handleFormSubmit(event) {
    event.preventDefault();

    const name = document.getElementById('appName').value.trim();
    const tag = document.getElementById('appTag').value.trim();
    const platform = document.getElementById('appPlatform').value;
    const version = document.getElementById('appVersion').value.trim();
    const size = document.getElementById('appSize').value.trim();
    const fileUrl = document.getElementById('appUrl').value.trim();
    const desc = document.getElementById('appDesc').value.trim();

    const extMap = {
        android: '.APK',
        windows: '.EXE',
        ios: '.IPA'
    };

    const newApp = {
        id: Date.now(),
        name: name.toUpperCase(),
        tag: tag.toUpperCase(),
        platform: platform,
        ext: extMap[platform] || '.ZIP',
        version: version,
        size: size,
        downloads: 1,
        desc: desc,
        fileUrl: fileUrl
    };

    appsDatabase.unshift(newApp);
    saveDatabase();
    filterApps();

    document.getElementById('newAppForm').reset();
    closeModal();

    const statusText = document.getElementById('statusText');
    statusText.style.color = 'var(--success-green)';
    statusText.innerText = `> NOVO PACOTE REGISTRADO: ${newApp.name} adicionado ao servidor.`;
}

// Inicializa
document.addEventListener('DOMContentLoaded', () => {
    renderApps(appsDatabase);
});