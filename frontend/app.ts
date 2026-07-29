// ─── Estado global de la aplicación ─────────────────────────────────────────
const state: {
    user: any;
    userPassword: string;
    progress: { reviewed: number; target: number };
    currentFolder: string;
    galleryFrom: string;
} = {
    user: null,
    userPassword: '',
    progress: { reviewed: 0, target: 0 },
    currentFolder: '',
    galleryFrom: ''
};

// ─── Helper: ¿estamos en escritorio? ─────────────────────────────────────────
const isDesktop = () => window.innerWidth >= 768;

const saveState = (viewName: string) => {
    localStorage.setItem('carnet_app_state', JSON.stringify({
        user: state.user,
        userPassword: state.userPassword,
        currentFolder: state.currentFolder,
        viewName: viewName,
        timestamp: Date.now()
    }));
};

const clearState = () => {
    localStorage.removeItem('carnet_app_state');
};

// ─── Sidebar de escritorio ────────────────────────────────────────────────────
const buildDesktopSidebar = () => {
    const sidebar = document.getElementById('desktop-sidebar');
    if (!sidebar || !isDesktop()) return;

    const course = (state as any).activeCourse;
    const folders = course === 'cap' ? CAP_FOLDERS : FOLDERS;
    const email = state.user?.email || '';

    sidebar.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100vh;">
            <!-- Logo / Cabecera -->
            <div style="padding:24px 20px 16px;border-bottom:1px solid rgba(255,255,255,0.06);">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                    <span style="font-size:28px;">🚛</span>
                    <div>
                        <div style="font-size:15px;font-weight:800;color:#fff;letter-spacing:-0.3px;">${course === 'cap' ? 'CAP' : 'Carnet C'}</div>
                        ${course === 'cap' ? '<div style="font-size:11px;color:rgba(148,163,184,0.8);">Certificado de Aptitud Profesional</div>' : ''}
                    </div>
                </div>
                ${email ? `<div style="display:flex;align-items:center;gap:6px;margin-top:10px;"><div style="width:7px;height:7px;background:#22c55e;border-radius:50%;flex-shrink:0;"></div><span style="font-size:11px;color:rgba(148,163,184,0.7);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${email}</span></div>` : ''}
            </div>

            <!-- Lista de módulos scrolleable -->
            <div id="sidebarFolderList" style="flex:1;overflow-y:auto;padding:12px 10px;">
                <div style="font-size:10px;color:rgba(148,163,184,0.5);font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;padding:0 4px;">Módulos</div>
                ${course !== 'cap' ? `
                <details class="simulacros-dropdown" style="margin-bottom:8px;">
                    <summary class="animate-pulse" style="display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;border-radius:8px;border:none;cursor:pointer;transition:all 0.15s;background:#facc15;color:#000;font-size:12px;font-weight:800;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;padding-right:6px;">🎓 Simulacro de Examen</span>
                        <span class="dropdown-arrow" style="font-size:10px;">▼</span>
                    </summary>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px 4px 0 4px;">
                        <button data-sidebar-folder="Simulacro de Examen" style="grid-column: span 2; padding:6px;border-radius:6px;border:1px solid rgba(250,204,21,0.5);background:rgba(250,204,21,0.2);color:#eab308;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s;text-align:center;">Todas las Preg.</button>
                        <button data-sidebar-folder="Simulacro 25" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">25 Preg.</button>
                        <button data-sidebar-folder="Simulacro 50" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">50 Preg.</button>
                        <button data-sidebar-folder="Simulacro 75" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">75 Preg.</button>
                        <button data-sidebar-folder="Simulacro 100" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">100 Preg.</button>
                    </div>
                </details>` : `
                <details class="simulacros-dropdown" style="margin-bottom:8px;">
                    <summary class="animate-pulse" style="display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;border-radius:8px;border:none;cursor:pointer;transition:all 0.15s;background:#facc15;color:#000;font-size:12px;font-weight:800;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;padding-right:6px;">🎓 Simulacro Global</span>
                        <span class="dropdown-arrow" style="font-size:10px;">▼</span>
                    </summary>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px 4px 0 4px;">
                        <button data-sidebar-folder="Simulacro CAP Global" style="grid-column: span 2; padding:6px;border-radius:6px;border:1px solid rgba(250,204,21,0.5);background:rgba(250,204,21,0.2);color:#eab308;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s;text-align:center;">Todas las Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Global 25" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">25 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Global 50" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">50 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Global 75" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">75 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Global 100" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">100 Preg.</button>
                    </div>
                </details>
                
                <details class="simulacros-dropdown" style="margin-bottom:8px;">
                    <summary style="display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;border-radius:8px;border:none;cursor:pointer;transition:all 0.15s;background:rgba(34,197,94,0.2);color:#4ade80;font-size:12px;font-weight:800;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;padding-right:6px;">🎓 Simulacro Común</span>
                        <span class="dropdown-arrow" style="font-size:10px;">▼</span>
                    </summary>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px 4px 0 4px;">
                        <button data-sidebar-folder="Simulacro CAP Común" style="grid-column: span 2; padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s;text-align:center;">Todas las Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Común 25" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">25 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Común 50" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">50 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Común 75" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">75 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Común 100" style="padding:6px;border-radius:6px;border:1px solid rgba(34,197,94,0.3);background:rgba(34,197,94,0.1);color:#4ade80;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">100 Preg.</button>
                    </div>
                </details>
                
                <details class="simulacros-dropdown" style="margin-bottom:8px;">
                    <summary style="display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;border-radius:8px;border:none;cursor:pointer;transition:all 0.15s;background:rgba(249,115,22,0.2);color:#fb923c;font-size:12px;font-weight:800;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;padding-right:6px;">🎓 Simulacro Específica</span>
                        <span class="dropdown-arrow" style="font-size:10px;">▼</span>
                    </summary>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px 4px 0 4px;">
                        <button data-sidebar-folder="Simulacro CAP Específica" style="grid-column: span 2; padding:6px;border-radius:6px;border:1px solid rgba(249,115,22,0.3);background:rgba(249,115,22,0.1);color:#fb923c;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s;text-align:center;">Todas las Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Específica 25" style="padding:6px;border-radius:6px;border:1px solid rgba(249,115,22,0.3);background:rgba(249,115,22,0.1);color:#fb923c;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">25 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Específica 50" style="padding:6px;border-radius:6px;border:1px solid rgba(249,115,22,0.3);background:rgba(249,115,22,0.1);color:#fb923c;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">50 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Específica 75" style="padding:6px;border-radius:6px;border:1px solid rgba(249,115,22,0.3);background:rgba(249,115,22,0.1);color:#fb923c;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">75 Preg.</button>
                        <button data-sidebar-folder="Simulacro CAP Específica 100" style="padding:6px;border-radius:6px;border:1px solid rgba(249,115,22,0.3);background:rgba(249,115,22,0.1);color:#fb923c;font-size:11px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;">100 Preg.</button>
                    </div>
                </details>
                `}
                ${folders.map(f => `
                    ${course === 'cap' && f === CAP_COMUN_FOLDERS[0] ? '<div style="background-color: #22c55e; color: white; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; margin:12px 0 6px; padding:4px 8px; border-radius: 4px;">Parte Común</div>' : ''}
                    ${course === 'cap' && f === CAP_ESPECIFICA_FOLDERS[0] ? '<div style="background-color: #f97316; color: white; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; margin:12px 0 6px; padding:4px 8px; border-radius: 4px;">Parte Específica</div>' : ''}
                    <button
                        data-sidebar-folder="${f}"
                        style="display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 10px;margin-bottom:2px;border-radius:8px;border:none;cursor:pointer;transition:all 0.15s;background:transparent;color:rgba(203,213,225,0.8);font-size:12px;font-weight:500;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;padding-right:6px;">${f}</span>
                        <span class="sidebar-count-${f.replace(/[^a-zA-Z0-9]/g,'_')}" style="font-size:10px;color:rgba(100,116,139,0.8);flex-shrink:0;">—</span>
                    </button>
                `).join('')}
            </div>

            <!-- Menú Inferior -->
            <div style="padding:16px 20px;border-top:1px solid rgba(255,255,255,0.06);">
                <button id="sidebarBtnHome" style="margin-top:14px;width:100%;padding:9px;border-radius:8px;border:1px solid rgba(59,130,246,0.3);background:rgba(59,130,246,0.1);color:rgba(147,197,253,0.9);font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;">← Menú principal</button>
                <button id="sidebarBtnLogout" style="margin-top:6px;width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:transparent;color:rgba(148,163,184,0.5);font-size:11px;cursor:pointer;transition:all 0.2s;">Cerrar sesión</button>
                <div style="text-align:center;font-size:10px;color:rgba(148,163,184,0.4);margin-top:12px;">v1.2.0</div>
            </div>
        </div>
    `;

    // Eventos del sidebar
    sidebar.querySelector('#sidebarBtnHome')?.addEventListener('click', () => {
        render('home');
    });

    sidebar.querySelector('#sidebarBtnLogout')?.addEventListener('click', async () => {
        await logActivity(state.user?.email || '', 'logout', 'carnet-c');
        state.user = null;
        state.userPassword = '';
        clearDesktopSidebar();
        render('login');
    });

    sidebar.querySelectorAll('[data-sidebar-folder]').forEach(btn => {
        const folderBtn = btn as HTMLElement;
        folderBtn.addEventListener('mouseenter', () => {
            if (folderBtn.dataset.sidebarFolder === 'Simulacro de Examen' || folderBtn.dataset.sidebarFolder === 'Simulacro CAP Global') {
                folderBtn.style.background = '#fef08a';
                folderBtn.style.color = '#000';
            } else if (folderBtn.dataset.sidebarFolder?.startsWith('Simulacro CAP Específica') || folderBtn.dataset.sidebarFolder === 'Simulacro CAP Específica') {
                folderBtn.style.background = 'rgba(249,115,22,0.2)';
            } else if (folderBtn.dataset.sidebarFolder?.startsWith('Simulacro ')) {
                folderBtn.style.background = 'rgba(34,197,94,0.2)';
            } else {
                folderBtn.style.background = 'rgba(59,130,246,0.12)';
                folderBtn.style.color = '#fff';
            }
        });
        folderBtn.addEventListener('mouseleave', () => {
            const isActive = folderBtn.dataset.sidebarFolder === state.currentFolder;
            if (folderBtn.dataset.sidebarFolder === 'Simulacro de Examen' || folderBtn.dataset.sidebarFolder === 'Simulacro CAP Global') {
                folderBtn.style.background = isActive ? '#eab308' : '#facc15';
                folderBtn.style.color = '#000';
            } else if (folderBtn.dataset.sidebarFolder?.startsWith('Simulacro CAP Específica') || folderBtn.dataset.sidebarFolder === 'Simulacro CAP Específica') {
                folderBtn.style.background = isActive ? '#f97316' : 'rgba(249,115,22,0.1)';
                folderBtn.style.color = isActive ? '#000' : '#fb923c';
            } else if (folderBtn.dataset.sidebarFolder?.startsWith('Simulacro ')) {
                folderBtn.style.background = isActive ? '#22c55e' : 'rgba(34,197,94,0.1)';
                folderBtn.style.color = isActive ? '#000' : '#4ade80';
            } else {
                folderBtn.style.background = isActive ? 'rgba(59,130,246,0.18)' : 'transparent';
                folderBtn.style.color = isActive ? '#fff' : 'rgba(203,213,225,0.8)';
            }
        });
        folderBtn.addEventListener('click', () => {
            const folder = folderBtn.dataset.sidebarFolder!;
            state.currentFolder = folder;
            highlightSidebarFolder(folder);
            
            const modal = document.getElementById('folderModal');
            const modalTitle = document.getElementById('modalFolderName');
            if (modal && modalTitle) {
                modalTitle.textContent = folder;
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            } else {
                render('review');
            }
        });
    });

    // Highlight el módulo activo
    if (state.currentFolder) highlightSidebarFolder(state.currentFolder);
};

const highlightSidebarFolder = (folder: string) => {
    document.querySelectorAll('[data-sidebar-folder]').forEach(btn => {
        const el = btn as HTMLElement;
        const isActive = el.dataset.sidebarFolder === folder;
        if (el.dataset.sidebarFolder === 'Simulacro de Examen' || el.dataset.sidebarFolder === 'Simulacro CAP Global') {
            el.style.background = isActive ? '#eab308' : '#facc15';
            el.style.color = '#000';
            el.style.fontWeight = '800';
        } else if (el.dataset.sidebarFolder?.startsWith('Simulacro CAP Específica') || el.dataset.sidebarFolder === 'Simulacro CAP Específica') {
            el.style.background = isActive ? '#f97316' : 'rgba(249,115,22,0.1)';
            el.style.color = isActive ? '#000' : '#fb923c';
            if (el.dataset.sidebarFolder !== 'Simulacro CAP Específica') {
                el.style.borderColor = isActive ? '#f97316' : 'rgba(249,115,22,0.3)';
            }
        } else if (el.dataset.sidebarFolder?.startsWith('Simulacro ')) {
            el.style.background = isActive ? '#22c55e' : 'rgba(34,197,94,0.1)';
            el.style.color = isActive ? '#000' : '#4ade80';
            if (el.dataset.sidebarFolder !== 'Simulacro CAP Común' && el.dataset.sidebarFolder !== 'Simulacro CAP Global') {
                el.style.borderColor = isActive ? '#22c55e' : 'rgba(34,197,94,0.3)';
            }
        } else {
            el.style.background = isActive ? 'rgba(59,130,246,0.18)' : 'transparent';
            el.style.color = isActive ? '#fff' : 'rgba(203,213,225,0.8)';
            el.style.fontWeight = isActive ? '700' : '500';
        }
    });
};

const clearDesktopSidebar = () => {
    const sidebar = document.getElementById('desktop-sidebar');
    if (sidebar) sidebar.innerHTML = '';
};

const updateSidebarCounts = (counts: Record<string, number>) => {
    const course = (state as any).activeCourse;
    const folders = course === 'cap' ? CAP_FOLDERS : FOLDERS;
    folders.forEach(f => {
        const key = f.replace(/[^a-zA-Z0-9]/g, '_');
        const countEl = document.querySelector(`.sidebar-count-${key}`) as HTMLElement;
        const btn = document.querySelector(`[data-sidebar-folder="${f}"]`) as HTMLElement;
        const nameSpan = btn?.querySelector('span:first-child') as HTMLElement;

        if (countEl) {
            const count = counts[f] || 0;
            countEl.textContent = count > 0 ? `(${count})` : '(0)';
            countEl.style.color = count > 0 ? 'rgba(100,116,139,0.8)' : 'rgba(239,68,68,0.7)';

            // Parpadeo rojo en el nombre si no hay imágenes
            if (nameSpan) {
                if (count === 0) {
                    nameSpan.classList.add('sidebar-empty-pulse');
                    nameSpan.style.color = '';
                } else {
                    nameSpan.classList.remove('sidebar-empty-pulse');
                }
            }
        }
    });
};


const updateTotalQuestionsUI = (total: number) => {
    const sidebarText = document.getElementById('sidebarProgressText');
    if (sidebarText) sidebarText.textContent = `${total}`;
    const mainText = document.getElementById('progressText');
    if (mainText) mainText.textContent = `${total}`;
};

const FOLDERS = [
    "Test 1001. Definiciones", "Test 1002. Masas y dimensiones", "Test 1003. Equipamiento 1", "Test 1004. Equipamiento 2",
    "Test 1005. La carga 1", "Test 1006. La carga 2", "Test 1007. Circulación 1", "Test 1008. Circulación 2",
    "Test 1009. Circulación 3", "Test 1010. Circulación 4", "Test 1011. Circulación 5", "Test 1012. Circulación 6",
    "Test 1013. Circulación 7", "Test 1014. Circulación 8", "Test 1015. Circulación 9", "Test 1016. Circulación 10",
    "Test 1017. Circulación 11", "Test 1018. Circulación 12", "Test 1019. Documentación 1", "Test 1020. Documentación 2",
    "Test 1021. El conductor 1", "Test 1022. El conductor 2", "Test 1023. El conductor 3", "Test 1024. El conductor 4",
    "Test 1025. Tacógrafo 1", "Test 1026. Tacógrafo 2", "Test 1027. Tacógrafo 3", "Test 1028. Tacógrafo 4",
    "Test 1029. Tacógrafo 5", "Test 1030. Transporte de mercancías", "Test 1031. Mecánica y mantenimiento 1",
    "Test 1032. Mecánica y mantenimiento 2", "Test 1033. Mecánica y mantenimiento 3", "Test 1034. Mecánica y mantenimiento 4",
    "Test 1035. Mecánica y mantenimiento 5", "Test 1036. Mecánica y mantenimiento 6", "Test 1037. Mecánica y mantenimiento 7",
    "Test 1038. Mecánica y mantenimiento 8", "Test 1039. Mecánica y mantenimiento 9", "Test 1040. Seguridad Vial",
    "Test 1041. Conducción eficiente"
];

const CAP_COMUN_FOLDERS = [
    "Objetivo 1.1", "Objetivo 1.2",
    "Objetivo 1.3", "Objetivo 1.3 BIS",
    "Examen Bloque 1", "Examen Bloque 2",
    "Objetivo 3.1", "Objetivo 3.2 y 3.3",
    "Objetivo 3.4", "Objetivo 3.5",
    "Objetivo 3.6", "Examen Bloque 3"
];

const CAP_ESPECIFICA_FOLDERS = [
    "Objetivo 1.4",
    "Objetivo 2.2",
    "Objetivo 3.7"
];

const CAP_FOLDERS = [...CAP_COMUN_FOLDERS, ...CAP_ESPECIFICA_FOLDERS];

const ALL_FOLDERS = [...FOLDERS, ...CAP_FOLDERS];

// ─── Vistas ──────────────────────────────────────────────────────────────────
const views = {
    login: `
        <div class="flex flex-col items-center justify-center h-full p-6">
            <div class="mb-8 text-center">
                <div class="text-5xl mb-3">🚛</div>
                <h1 class="text-3xl font-bold text-primary">Conductores Profesionales</h1>
                <p class="text-gray-400 text-sm mt-2">Plataforma de formación profesional</p>
            </div>

            <div class="w-full max-w-sm bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl">

                <div id="firstTimeHint" class="hidden mb-4 bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
                    <p class="text-blue-300 text-xs text-center">🔑 Email nuevo detectado.<br>Elige tu contraseña (mín. 8 caracteres alfanuméricos).</p>
                </div>

                <label class="block text-sm text-gray-400 mb-1">Email</label>
                <input type="email" id="loginEmail" placeholder="tucorreo@ejemplo.com"
                    class="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:border-primary text-white mb-4">

                <label class="block text-sm text-gray-400 mb-1">Contraseña</label>
                <p class="text-gray-500 text-xs mb-2">Mín. 8 caracteres alfanuméricos (letras y números)</p>
                <div class="relative mb-2">
                    <input type="password" id="loginPassword" placeholder="Tu contraseña"
                        class="w-full px-4 py-3 pr-12 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:border-primary text-white">
                    <button id="btnTogglePass" type="button"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors text-lg">
                        👁
                    </button>
                </div>

                <div id="loginError" class="hidden text-red-400 text-sm text-center mb-3 bg-red-400/10 rounded-lg py-2"></div>

                <button id="btnLogin" class="w-full bg-primary hover:bg-blue-600 font-bold py-3 px-4 rounded-lg transition-colors mt-2">
                    Acceder →
                </button>

                <button id="btnForgotToggle" type="button"
                    class="w-full text-gray-500 hover:text-blue-400 text-xs mt-4 transition-colors py-1">
                    ¿Olvidaste tu clave? Haz clic aquí
                </button>

                <div id="forgotSection" class="hidden mt-3 pt-4 border-t border-gray-700">
                    <p class="text-gray-400 text-xs mb-3 text-center">Introduce tu email y tu nueva contraseña</p>
                    <input type="email" id="forgotEmail" placeholder="tucorreo@ejemplo.com"
                        class="w-full px-4 py-2.5 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:border-amber-500 text-white mb-2 text-sm">
                    <input type="password" id="forgotNewPassword" placeholder="Nueva contraseña (mín. 8 alfanuméricos)"
                        class="w-full px-4 py-2.5 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:border-amber-500 text-white mb-2 text-sm">
                    <div id="forgotError" class="hidden text-red-400 text-xs text-center mb-2"></div>
                    <div id="forgotSuccess" class="hidden text-green-400 text-xs text-center mb-2">✅ Contraseña actualizada. Ahora inicia sesión.</div>
                    <button id="btnResetPassword" type="button"
                        class="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2.5 rounded-lg transition-colors text-sm">
                        🔄 Cambiar contraseña
                    </button>
                </div>
            </div>
        </div>
    `,

    home: `
        <div class="flex flex-col h-full">
            <div class="w-full bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
                <div>
                    <h1 class="text-lg font-bold text-white">Conductores Profesionales</h1>
                    <p id="homeUserLabel" class="text-xs text-gray-500"></p>
                </div>
                <button id="btnHomeLogout" class="text-gray-500 hover:text-white text-sm transition-colors">Salir</button>
            </div>
            <div class="flex-1 overflow-y-auto p-6">
                <p class="text-gray-400 text-sm mb-6 text-center">Selecciona un módulo de formación</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">

                    <button id="btnGoExamenesCAP" class="group w-full text-left bg-gradient-to-br from-teal-700 to-emerald-900 border border-teal-600 hover:from-teal-600 hover:to-emerald-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">📝</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white">CAP - Teórico</h2>
                            </div>
                            <div class="text-teal-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                    <button id="btnGoCarnetC" class="group w-full text-left bg-gradient-to-br from-blue-700 to-blue-900 border border-blue-600 hover:from-blue-600 hover:to-blue-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">🚛</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white">CARNET C - Teórico</h2>
                            </div>
                            <div class="text-blue-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                    <button id="btnGoExamenesC" class="group w-full text-left bg-gradient-to-br from-orange-700 to-orange-900 border border-orange-600 hover:from-orange-600 hover:to-orange-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">🎥</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white">CAP Y CARNET C - Prácticos</h2>
                            </div>
                            <div class="text-orange-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                    <button id="btnGoTacografo" class="group w-full text-left bg-gradient-to-br from-purple-800 to-fuchsia-900 border border-purple-700 hover:from-purple-700 hover:to-fuchsia-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">⏱️</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white">TACÓGRAFO</h2>
                            </div>
                            <div class="text-purple-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                    <button id="btnGoAdmin" class="hidden group w-full text-left bg-gradient-to-br from-slate-700 to-slate-900 border border-slate-500 hover:from-slate-600 hover:to-slate-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">🔒</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white">ADMINISTRACIÓN</h2>
                            </div>
                            <div class="text-slate-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                </div>
                <div class="mt-8 text-center text-xs text-gray-600">v1.2.0</div>
            </div>
        </div>
    `,

    examenesCarnetC: `
        <div class="flex flex-col h-full bg-black">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between border-b border-gray-800">
                <button id="btnBackFromExamenes" class="text-primary font-bold flex items-center gap-2">← Menú</button>
                <h2 class="text-lg font-bold text-white">Exámenes Carnet C</h2>
                <div class="w-16"></div>
            </div>
            <div class="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
                <div class="w-full max-w-4xl">
                    <h3 class="text-xl font-bold text-white mb-4 text-center">Gala Maniobras Carnet C</h3>
                    <video controls controlslist="nodownload" class="w-full rounded-xl shadow-2xl border border-gray-700 bg-black">
                        <source src="/assets/gala-maniobras.mp4" type="video/mp4">
                        Tu navegador no soporta reproducción de videos.
                    </video>
                </div>
            </div>
        </div>
    `,

    examenesCAP: `
        <div class="flex flex-col h-full">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between border-b border-gray-800">
                <button id="btnBackFromExamenesCAP" class="text-primary font-bold flex items-center gap-2">← Menú</button>
                <h2 class="text-lg font-bold">Exámenes CAP</h2>
                <div class="w-16"></div>
            </div>
            <div class="flex-1 overflow-y-auto p-4">
                <p class="text-gray-400 text-sm mb-6 px-2 text-center">Selecciona la sección del Certificado de Aptitud Profesional.</p>
                <div class="space-y-4 max-w-md mx-auto">
                    <button id="btnCapComun" class="group w-full text-left bg-gradient-to-br from-blue-800 to-indigo-900 border border-blue-700 hover:from-blue-700 hover:to-indigo-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">📚</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white mb-1">Parte Común</h2>
                                <p class="text-blue-200 text-sm">Contenido común para todos los permisos.</p>
                            </div>
                            <div class="text-blue-300 text-xl mt-1">→</div>
                        </div>
                    </button>

                    <button id="btnCapEspecifica" class="group w-full text-left bg-gradient-to-br from-amber-700 to-orange-900 border border-amber-600 hover:from-amber-600 hover:to-orange-800 rounded-2xl p-6 shadow-xl transition-all duration-200 active:scale-95">
                        <div class="flex items-start gap-4">
                            <div class="text-4xl">🚚</div>
                            <div class="flex-1">
                                <h2 class="text-xl font-extrabold text-white mb-1">Parte Específica</h2>
                                <p class="text-amber-200 text-sm">Contenido específico (Mercancías y Viajeros).</p>
                            </div>
                            <div class="text-amber-300 text-xl mt-1">→</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    `,

    tacografo: `
        <div class="flex flex-col h-full bg-black">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between border-b border-gray-800 shrink-0">
                <button id="btnBackFromTacografo" class="text-primary font-bold flex items-center gap-2">← Menú</button>
                <h2 class="text-lg font-bold text-white">Tacógrafo</h2>
                <div class="w-16"></div>
            </div>
            <div class="flex-1 overflow-y-auto p-4 flex flex-col items-center">
                <div class="w-full max-w-4xl">
                    <div id="tacografoUploadSection" class="mb-6 bg-gray-800 p-6 rounded-xl border border-gray-700 text-center hidden">
                        <h3 class="text-white font-bold mb-4">Añadir video al Tacógrafo</h3>
                        <p class="text-gray-400 text-sm mb-4">Sube un video para que todos los usuarios puedan verlo.</p>
                        <input type="file" id="tacografoVideoUpload" accept="video/*" class="block w-full max-w-sm mx-auto text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer transition-all" />
                        <div id="tacografoUploadProgress" class="hidden text-sm text-purple-400 mt-4 animate-pulse">Subiendo video... Por favor espera.</div>
                    </div>
                    
                    <div id="tacografoVideoContainer" class="grid grid-cols-1 gap-6">
                        <!-- Videos will be injected here -->
                    </div>
                </div>
            </div>
        </div>
    `,

    admin: `
        <div class="flex flex-col h-full">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between border-b border-gray-800 shrink-0">
                <button id="btnBackFromAdmin" class="text-primary font-bold flex items-center gap-2">← Menú</button>
                <h2 class="text-lg font-bold">🔒 Administración</h2>
                <div class="w-16"></div>
            </div>
            <div class="flex-1 overflow-y-auto">

                <div class="px-4 pt-5 pb-2">
                    <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">👤 Usuarios Registrados</h3>
                    <div id="usersLoading" class="flex items-center justify-center h-20 text-gray-500 text-sm">Cargando usuarios...</div>
                    <div id="usersContainer" class="hidden rounded-xl overflow-hidden border border-gray-700">
                        <table class="w-full text-xs">
                            <thead class="bg-gray-800">
                                <tr>
                                    <th class="px-3 py-3 text-left text-gray-300 font-semibold">Email</th>
                                    <th class="px-3 py-3 text-center text-gray-300 font-semibold">Estado</th>
                                    <th class="px-3 py-3 text-center text-gray-300 font-semibold">Acciones</th>
                                </tr>
                            </thead>
                            <tbody id="usersBody" class="divide-y divide-gray-800"></tbody>
                        </table>
                    </div>
                </div>

                <div class="mx-4 my-4 h-px bg-gray-800"></div>

                <div class="px-4 pb-2">
                    <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">🖼️ Galería Completa Carnet C</h3>
                    <button id="btnAdminGallery" class="w-full bg-indigo-700 hover:bg-indigo-600 text-white p-4 rounded-xl flex items-center gap-4 transition-all shadow-lg active:scale-95">
                        <div class="text-left flex-1">
                            <h4 class="font-bold text-base">Ver Galería Completa</h4>
                            <p class="text-xs text-indigo-300">Todas las imágenes subidas al Carnet C, organizadas por sección</p>
                        </div>
                        <span class="text-indigo-300 text-xl">→</span>
                    </button>
                </div>

                <div class="mx-4 my-4 h-px bg-gray-800"></div>

                <div class="px-4 pb-2">
                    <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">🔧 Recuperar Fotos Perdidas</h3>
                    <p class="text-gray-500 text-xs mb-3">Imágenes que están en el almacenamiento (R2) pero que no aparecen en la app porque les falta el registro en la base de datos.</p>
                    <button id="btnCheckOrphans" class="w-full bg-amber-700 hover:bg-amber-600 text-white p-4 rounded-xl flex items-center gap-4 transition-all shadow-lg active:scale-95 mb-3">
                        <div class="text-left flex-1">
                            <h4 class="font-bold text-base">🔍 Escanear Fotos Perdidas</h4>
                            <p class="text-xs text-amber-300">Detecta imágenes en R2 que no están en la base de datos</p>
                        </div>
                    </button>
                    <div id="orphansResult" class="hidden"></div>
                </div>

                <div class="mx-4 my-4 h-px bg-gray-800"></div>

                <div class="px-4 pb-2">
                    <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">📊 Logs de Acceso</h3>
                    <p class="text-gray-500 text-xs mb-3">Agrupados por usuario · Haz clic para expandir</p>
                </div>
                <div id="logsLoading" class="flex items-center justify-center h-20 text-gray-500 text-sm">Cargando registros...</div>
                <div id="logsGrouped" class="hidden pb-6"></div>

            </div>
        </div>
    `,

    dashboard: `
        <div class="flex flex-col h-full relative">
            <div id="loadingOverlay" class="absolute inset-0 bg-black/80 z-50 flex-col items-center justify-center hidden">
                <div class="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mb-4"></div>
                <p class="text-white font-semibold animate-pulse">Procesando imagen...</p>
            </div>

            <!-- Modal selección (mobile bottom sheet / desktop centrado) -->
            <div id="folderModal" class="fixed inset-0 bg-black/70 z-40 hidden flex items-end md:items-center md:justify-center md:p-8">
                <div class="w-full md:max-w-md bg-gray-800 border border-gray-700 md:rounded-2xl rounded-t-2xl p-6 pb-8 shadow-2xl">
                    <p class="text-gray-400 text-xs mb-1">Sección seleccionada:</p>
                    <h3 id="modalFolderName" class="text-white font-bold text-base mb-5 leading-tight"></h3>
                    <div class="grid grid-cols-2 gap-3 mb-4" id="modalBtnGrid">
                        <button id="modalBtnUpload" class="bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95">
                            <span class="text-2xl">📸</span>
                            <span class="text-sm">Subir Captura</span>
                        </button>
                        <button id="modalBtnTest" class="bg-primary hover:bg-blue-600 text-white font-bold py-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95">
                            <span class="text-2xl">📝</span>
                            <span class="text-sm">Practicar Test</span>
                        </button>
                    </div>
                    <button id="modalBtnClose" class="w-full py-3 text-gray-400 hover:text-white text-sm transition-colors">Cancelar</button>
                </div>
            </div>

            <!-- Vista mobile: lista con header y barra progreso -->
            <div class="flex flex-col h-full md:hidden">
                <div class="flex-1 p-4 flex flex-col items-center justify-start relative pt-12 overflow-y-auto pb-24">
                    <div class="absolute top-4 right-4 flex items-center gap-3">
                        <button id="btnBackToHome" class="text-gray-400 hover:text-white transition-colors text-sm">← Menú</button>
                    </div>
                    <h2 id="dashboardMobileTitle" class="text-2xl font-bold mb-1">¡A por el Apto!</h2>
                    <p id="userGreeting" class="text-gray-400 text-xs mb-4"></p>
                    <div class="w-full mb-4">
                        <p class="text-gray-500 text-xs mb-2">Selecciona un módulo:</p>
                        <div id="folderGrid" class="grid grid-cols-1 gap-1 w-full"></div>
                    </div>
                    <input type="file" id="photoUpload" accept="image/*" multiple class="hidden">
                </div>
                <div class="w-full bg-gray-900 border-t border-gray-800 p-4">
                    <div class="text-center text-xs text-gray-600 mt-2">v1.2.0</div>
                </div>
            </div>

            <!-- Vista desktop: panel de bienvenida con instrucciones -->
            <div class="hidden md:flex flex-col h-full items-center justify-center p-12 text-center">
                <div style="font-size:72px;margin-bottom:24px;">📋</div>
                <h2 id="dashboardDesktopTitle" style="font-size:28px;font-weight:800;color:#fff;margin-bottom:12px;">¡A por el Apto!</h2>
                <p style="color:rgba(148,163,184,0.7);font-size:15px;max-width:360px;line-height:1.6;">Elige cualquier test del panel izquierdo para empezar a practicar.</p>
                <!-- Elementos ocultos para compatibilidad JS -->
                <p id="userGreeting" class="hidden"></p>
                <div id="folderGrid" class="hidden"></div>
                <input type="file" id="photoUpload" accept="image/*" multiple class="hidden">
                <span id="progressText" class="hidden">0</span>
                <button id="btnBackToHome" class="hidden">← Menú</button>
            </div>
        </div>
    `,

    gallery: `
        <div class="flex flex-col h-full relative overflow-hidden bg-black">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between shrink-0 shadow-lg relative z-10">
                <button id="btnBackToDashFromGallery" class="text-primary font-bold flex items-center gap-2">&larr; Menú</button>
                <h2 class="text-xl font-bold">Galería</h2>
                <div class="w-8"></div>
            </div>
            <div class="flex-1 overflow-y-auto p-4">
                <div id="galleryContainer" class="grid grid-cols-2 gap-4"></div>
                <div id="galleryEmpty" class="hidden text-center text-gray-500 mt-10">No hay imágenes.</div>
            </div>

            <!-- Lightbox -->
            <div id="galleryLightbox" class="fixed inset-0 z-50 hidden flex-col" style="background:rgba(0,0,0,0.95);">
                <!-- Header del lightbox -->
                <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;">
                    <span id="lightboxFolder" style="font-size:12px;color:rgba(148,163,184,0.7);max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
                    <span id="lightboxCounter" style="font-size:13px;color:rgba(148,163,184,0.6);font-variant-numeric:tabular-nums;">1 / 1</span>
                    <button id="lightboxClose" style="background:rgba(255,255,255,0.08);border:none;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;transition:background 0.2s;">✕</button>
                </div>
                <!-- Imagen principal -->
                <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden;">
                    <img id="lightboxImg" src="" alt="" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;box-shadow:0 8px 40px rgba(0,0,0,0.6);">
                </div>
                <!-- Navegación -->
                <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-top:1px solid rgba(255,255,255,0.08);flex-shrink:0;gap:12px;">
                    <button id="lightboxPrev" style="flex:1;padding:12px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.1);border-radius:12px;color:#fff;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;">← Anterior</button>
                    <button id="lightboxNext" style="flex:1;padding:12px;background:#3b82f6;border:none;border-radius:12px;color:#fff;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;">Siguiente →</button>
                </div>
            </div>
        </div>
    `,


    review: `
        <div class="flex flex-col h-full relative overflow-hidden bg-black">
            <!-- Header: mobile muestra título del test, desktop es minimal -->
            <div class="w-full bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between shrink-0 shadow-lg relative z-10">
                <button id="btnBackToDash" class="text-primary font-bold flex items-center gap-2 text-sm">&larr; Menú</button>
                <h2 id="reviewFolderTitle" class="text-sm font-semibold text-gray-300 truncate max-w-xs text-center">Test</h2>
                <div id="reviewCounter" class="text-xs text-gray-500 font-mono">1 / 1</div>
            </div>

            <!-- Área de contenido principal -->
            <div id="reviewContent" class="hidden flex-1 flex flex-col overflow-hidden">
                <!-- Imagen de la flashcard -->
                <div id="imageContainer" class="flex-1 flex items-center justify-center p-4 md:p-8 overflow-hidden">
                    <img id="flashcardImage" src="" class="max-w-full max-h-full object-contain rounded-xl shadow-2xl" style="max-height:calc(100vh - 180px);">
                </div>
                <!-- Nombre del módulo -->
                <div id="questionModuleName" class="text-center text-xs md:text-sm font-bold text-blue-400 pb-3 px-4 shrink-0 truncate"></div>
            </div>

            <!-- Estado vacío -->
            <div id="reviewEmptyState" class="flex-1 w-full flex flex-col items-center justify-center p-6 text-center">
                <div style="font-size:56px;margin-bottom:16px;">📭</div>
                <h2 class="text-2xl font-bold mb-4 text-white">¡No hay imágenes!</h2>
                <p class="text-gray-400 mb-8 max-w-xs">No hay preguntas en esta carpeta todavía.</p>
                <button id="btnEmptyBack" class="w-full max-w-sm bg-primary hover:bg-blue-600 font-bold py-3 px-4 rounded-lg transition-colors">Volver al Menú</button>
            </div>

            <!-- Barra de navegación inferior -->
            <div id="navigationBar" class="hidden w-full bg-gray-900 border-t border-gray-800 p-3 flex items-center justify-between gap-3 shrink-0">
                <button id="btnPrevImage" class="bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-xl transition-colors flex-1">&larr; Anterior</button>
                <div class="flex flex-col items-center justify-center min-w-[80px] w-full max-w-[120px]">
                    <div id="navCounter" class="text-xs text-gray-400 font-mono text-center mb-1">1 / 1</div>
                    <div class="w-full bg-gray-800 rounded-full h-1.5 mb-1 overflow-hidden">
                        <div id="navProgressBar" class="bg-green-500 h-1.5 rounded-full transition-all duration-300" style="width: 0%"></div>
                    </div>
                    <div id="navPercent" class="text-[10px] text-green-400 font-bold">0%</div>
                </div>
                <button id="btnNextImage" class="bg-primary hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition-colors flex-1">Siguiente &rarr;</button>
            </div>

            <!-- Modal de Test Completado -->
            <div id="testCompletedModal" class="hidden absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <div class="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl transform transition-all scale-95 opacity-0 duration-300" id="testCompletedContent">
                    <div class="text-5xl mb-4">🏆</div>
                    <h2 class="text-2xl font-bold text-white mb-2">¡Test completado!</h2>
                    <p class="text-gray-400 mb-6">Has finalizado todas las preguntas de esta sección.</p>
                    <button id="btnTestCompletedClose" class="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl transition-colors">Cerrar y volver</button>
                </div>
            </div>
        </div>
    `
};

// ─── Render ───────────────────────────────────────────────────────────────────
const render = (viewName: keyof typeof views) => {
    if (viewName === 'login') clearState();
    else if (state.user) saveState(viewName);

    const appDiv = document.getElementById('app');
    if (appDiv) appDiv.innerHTML = views[viewName];
    // En desktop: mostrar/ocultar sidebar según vista
    const sidebar = document.getElementById('desktop-sidebar');
    if (sidebar && isDesktop()) {
        const showSidebar = viewName === 'dashboard' || viewName === 'review';
        sidebar.style.display = showSidebar ? 'flex' : 'none';
        if (showSidebar && state.user) buildDesktopSidebar();
    }
    attachEvents(viewName);
};

// ─── Log de actividad ────────────────────────────────────────────────────────
const logActivity = async (sectionOrEmail: string, action: string, sectionOpt?: string) => {
    let email: string;
    let section: string;
    if (sectionOpt !== undefined) {
        email = sectionOrEmail;
        section = sectionOpt;
    } else {
        email = state.user?.email || 'anonymous';
        section = sectionOrEmail;
    }
    try {
        await fetch('/api/log-activity', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, section, action, user_agent: navigator.userAgent })
        });
    } catch (e) { /* silencioso */ }
};

// ─── Eventos por vista ───────────────────────────────────────────────────────
const attachEvents = (viewName: string) => {

    // ── LOGIN ─────────────────────────────────────────────────────────────────
    if (viewName === 'login') {

        document.getElementById('btnTogglePass')?.addEventListener('click', () => {
            const pwd = document.getElementById('loginPassword') as HTMLInputElement;
            const btn = document.getElementById('btnTogglePass') as HTMLButtonElement;
            if (pwd.type === 'password') { pwd.type = 'text'; btn.textContent = '🔒'; }
            else { pwd.type = 'password'; btn.textContent = '👁'; }
        });

        document.getElementById('loginEmail')?.addEventListener('keydown', (e: any) => {
            if (e.key === 'Enter') (document.getElementById('loginPassword') as HTMLInputElement)?.focus();
        });

        document.getElementById('loginPassword')?.addEventListener('keydown', (e: any) => {
            if (e.key === 'Enter') document.getElementById('btnLogin')?.click();
        });

        document.getElementById('btnForgotToggle')?.addEventListener('click', () => {
            const sec = document.getElementById('forgotSection');
            if (sec) {
                const isHidden = sec.classList.contains('hidden');
                sec.classList.toggle('hidden', !isHidden);
                if (!isHidden) {
                    (document.getElementById('forgotEmail') as HTMLInputElement).value = '';
                    (document.getElementById('forgotNewPassword') as HTMLInputElement).value = '';
                    const fe = document.getElementById('forgotError');
                    if (fe) fe.classList.add('hidden');
                    const fs = document.getElementById('forgotSuccess');
                    if (fs) fs.classList.add('hidden');
                }
            }
        });

        document.getElementById('btnLogin')?.addEventListener('click', async () => {
            const emailEl = document.getElementById('loginEmail') as HTMLInputElement;
            const pwdEl = document.getElementById('loginPassword') as HTMLInputElement;
            const errorEl = document.getElementById('loginError');
            const email = emailEl.value.trim();
            const password = pwdEl.value;

            if (!email) {
                if (errorEl) { errorEl.textContent = 'Ingresa un email para continuar'; errorEl.classList.remove('hidden'); }
                return;
            }
            if (!password) {
                if (errorEl) { errorEl.textContent = 'Introduce tu contraseña'; errorEl.classList.remove('hidden'); }
                return;
            }
            if (errorEl) errorEl.classList.add('hidden');

            const btn = document.getElementById('btnLogin') as HTMLButtonElement;
            btn.textContent = 'Verificando...';
            btn.disabled = true;

            try {
                const res = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, user_agent: navigator.userAgent })
                });
                const data = await res.json();

                if (data.success) {
                    state.user = { email: data.email };
                    state.userPassword = password;
                    if (!state.currentFolder) state.currentFolder = FOLDERS[0];
                    render('home');
                } else {
                    // Mostrar hint si es email nuevo con contraseña inválida
                    if (data.error && (data.error.includes('al menos') || data.error.includes('letra') || data.error.includes('número'))) {
                        document.getElementById('firstTimeHint')?.classList.remove('hidden');
                    }
                    if (errorEl) {
                        errorEl.textContent = data.error || 'Contraseña incorrecta';
                        errorEl.classList.remove('hidden');
                    }
                    btn.textContent = 'Acceder →';
                    btn.disabled = false;
                }
            } catch (e) {
                if (errorEl) { errorEl.textContent = 'Error de conexión. Inténtalo de nuevo.'; errorEl.classList.remove('hidden'); }
                btn.textContent = 'Acceder →';
                btn.disabled = false;
            }
        });

        document.getElementById('btnResetPassword')?.addEventListener('click', async () => {
            const forgotEl = document.getElementById('forgotEmail') as HTMLInputElement;
            const forgotPwdEl = document.getElementById('forgotNewPassword') as HTMLInputElement;
            const forgotErrorEl = document.getElementById('forgotError');
            const forgotSuccessEl = document.getElementById('forgotSuccess');
            const email = forgotEl.value.trim();
            const newPwd = forgotPwdEl.value;

            if (!email) {
                if (forgotErrorEl) { forgotErrorEl.textContent = 'Ingresa tu email'; forgotErrorEl.classList.remove('hidden'); }
                return;
            }
            if (!newPwd || newPwd.length < 8) {
                if (forgotErrorEl) { forgotErrorEl.textContent = 'La contraseña debe tener al menos 8 caracteres'; forgotErrorEl.classList.remove('hidden'); }
                return;
            }
            if (!/^[a-zA-Z0-9]+$/.test(newPwd)) {
                if (forgotErrorEl) { forgotErrorEl.textContent = 'Solo letras y números (sin espacios ni símbolos)'; forgotErrorEl.classList.remove('hidden'); }
                return;
            }
            if (forgotErrorEl) forgotErrorEl.classList.add('hidden');
            if (forgotSuccessEl) forgotSuccessEl.classList.add('hidden');

            const btn = document.getElementById('btnResetPassword') as HTMLButtonElement;
            btn.textContent = 'Guardando...';
            btn.disabled = true;

            try {
                const res = await fetch('/api/reset-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, new_password: newPwd })
                });
                const data = await res.json();

                if (data.success) {
                    if (forgotSuccessEl) forgotSuccessEl.classList.remove('hidden');
                    forgotEl.value = '';
                    forgotPwdEl.value = '';
                } else {
                    if (forgotErrorEl) {
                        forgotErrorEl.textContent = data.error || 'No se pudo cambiar la clave';
                        forgotErrorEl.classList.remove('hidden');
                    }
                }
            } catch (e) {
                if (forgotErrorEl) { forgotErrorEl.textContent = 'Error de conexión'; forgotErrorEl.classList.remove('hidden'); }
            } finally {
                btn.textContent = '🔄 Cambiar contraseña';
                btn.disabled = false;
            }
        });
    }

    // ── HOME ──────────────────────────────────────────────────────────────────
    if (viewName === 'home') {
        const label = document.getElementById('homeUserLabel');
        if (label && state.user?.email) label.textContent = state.user.email;

        if (state.user?.email === 'ncarrillok@gmail.com') {
            document.getElementById('btnGoAdmin')?.classList.remove('hidden');
        }

        document.getElementById('btnHomeLogout')?.addEventListener('click', async () => {
            await logActivity(state.user?.email || '', 'logout', 'home');
            state.user = null;
            state.userPassword = '';
            render('login');
        });

        document.getElementById('btnGoCarnetC')?.addEventListener('click', async () => {
            (state as any).activeCourse = 'carnet-c';
            await logActivity('carnet-c', 'enter');
            await loadProgress();
            render('dashboard');
        });

        document.getElementById('btnGoExamenesC')?.addEventListener('click', async () => {
            await logActivity('examenes-c', 'enter');
            render('examenesCarnetC');
        });

        document.getElementById('btnGoCAP')?.addEventListener('click', async () => {
            await logActivity('cap', 'enter');
            alert('Módulo de CAP en desarrollo.');
        });

        document.getElementById('btnGoExamenesCAP')?.addEventListener('click', async () => {
            (state as any).activeCourse = 'cap';
            await logActivity('examenes-cap', 'enter');
            await loadProgress();
            render('dashboard');
        });

        document.getElementById('btnGoTacografo')?.addEventListener('click', async () => {
            await logActivity('tacografo', 'enter');
            render('tacografo');
        });

        document.getElementById('btnGoAdmin')?.addEventListener('click', async () => {
            render('admin');
        });
    }

    // ── EXAMENES CARNET C ─────────────────────────────────────────────────────
    if (viewName === 'examenesCarnetC') {
        document.getElementById('btnBackFromExamenes')?.addEventListener('click', () => render('home'));
    }

    // ── EXÁMENES CAP ──────────────────────────────────────────────────────────
    if (viewName === 'examenesCAP') {
        document.getElementById('btnBackFromExamenesCAP')?.addEventListener('click', () => render('home'));
        document.getElementById('btnCapComun')?.addEventListener('click', async () => {
            (state as any).activeCourse = 'cap-comun';
            await loadProgress();
            render('dashboard');
        });
        document.getElementById('btnCapEspecifica')?.addEventListener('click', async () => {
            (state as any).activeCourse = 'cap-especifica';
            await loadProgress();
            render('dashboard');
        });
    }

    // ── TACÓGRAFO ─────────────────────────────────────────────────────────────
    if (viewName === 'tacografo') {
        document.getElementById('btnBackFromTacografo')?.addEventListener('click', () => render('home'));
        
        const inputUpload = document.getElementById('tacografoVideoUpload') as HTMLInputElement;
        const uploadSection = document.getElementById('tacografoUploadSection');
        const uploadProgress = document.getElementById('tacografoUploadProgress');
        const container = document.getElementById('tacografoVideoContainer');
        
        const isAdmin = state.user?.email === 'ncarrillok@gmail.com';
        
        if (isAdmin && uploadSection) {
            uploadSection.classList.remove('hidden');
        }
        
        const loadVideos = async () => {
            if (!container) return;
            container.innerHTML = '<div class="text-gray-400 text-center py-8">Cargando videos...</div>';
            try {
                const res = await fetch('/api/tacografo/videos');
                const data = await res.json();
                if (data.success) {
                    container.innerHTML = '';
                    if (data.videos.length === 0) {
                        container.innerHTML = '<div class="text-gray-400 text-center py-8">No hay videos subidos.</div>';
                        return;
                    }
                    data.videos.forEach((vid: any) => {
                        const wrapper = document.createElement('div');
                        wrapper.className = 'bg-gray-900 p-4 rounded-xl border border-gray-700 shadow-xl relative';
                        
                        // Clean up the name for display: remove timestamp prefix and extension, and replace underscores with spaces (for old videos)
                        let displayName = vid.name.replace(/^[0-9]+-/, '').replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
                        
                        if (/conduccio/i.test(displayName) || /descanso/i.test(displayName)) {
                            displayName = "Tiempos de Conducción y Descanso";
                        }
                        if (/tacografo/i.test(displayName) || /tacógrafo/i.test(displayName)) {
                            displayName = "El Tacógrafo";
                        }

                        const title = document.createElement('h4');
                        title.className = 'text-white font-bold mb-3 truncate text-center pr-8';
                        title.textContent = displayName;
                        
                        const video = document.createElement('video');
                        video.controls = true;
                        video.className = 'w-full rounded-lg bg-black';
                        video.src = vid.url;
                        
                        wrapper.appendChild(title);
                        wrapper.appendChild(video);
                        
                        if (isAdmin) {
                            const btnDelete = document.createElement('button');
                            btnDelete.innerHTML = '🗑️';
                            btnDelete.className = 'absolute top-3 right-3 text-red-500 hover:text-red-400 p-2 bg-gray-800 rounded-lg transition-colors';
                            btnDelete.addEventListener('click', async () => {
                                if (confirm('¿Eliminar este video?')) {
                                    btnDelete.disabled = true;
                                    btnDelete.style.opacity = '0.5';
                                    await fetch('/api/tacografo/videos/' + encodeURIComponent(vid.key) + '?email=' + encodeURIComponent(state.user!.email!), {
                                        method: 'DELETE'
                                    });
                                    loadVideos();
                                }
                            });
                            wrapper.appendChild(btnDelete);
                        }
                        
                        container.appendChild(wrapper);
                    });
                }
            } catch(e) {
                if (container) container.innerHTML = '<div class="text-red-400 text-center py-8">Error al cargar videos.</div>';
            }
        };
        
        inputUpload?.addEventListener('change', async (e: Event) => {
            const files = (e.target as HTMLInputElement).files;
            if (!files || files.length === 0 || !isAdmin) return;
            
            const file = files[0];
            const formData = new FormData();
            formData.append('file', file);
            formData.append('email', state.user!.email!);
            
            if (uploadProgress) {
                uploadProgress.classList.remove('hidden');
            }
            if (inputUpload) {
                inputUpload.disabled = true;
            }
            
            try {
                const res = await fetch('/api/tacografo/upload', {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();
                if (data.success) {
                    await loadVideos();
                } else {
                    alert('Error: ' + data.error);
                }
            } catch (e) {
                alert('Error de conexión al subir');
            } finally {
                if (uploadProgress) {
                    uploadProgress.classList.add('hidden');
                }
                if (inputUpload) {
                    inputUpload.disabled = false;
                    inputUpload.value = '';
                }
            }
        });
        
        loadVideos();
    }

    // ── ADMIN ─────────────────────────────────────────────────────────────────
    if (viewName === 'admin') {
        document.getElementById('btnBackFromAdmin')?.addEventListener('click', () => render('home'));
        document.getElementById('btnAdminGallery')?.addEventListener('click', () => {
            state.galleryFrom = 'admin';
            render('gallery');
        });

        const adminEmail = state.user?.email || '';
        const adminPwd = state.userPassword || '';

        const loadUsers = async () => {
            const usersLoading = document.getElementById('usersLoading');
            const usersContainer = document.getElementById('usersContainer');
            const usersBody = document.getElementById('usersBody');
            try {
                const res = await fetch(`/api/admin-users?email=${encodeURIComponent(adminEmail)}&password=${encodeURIComponent(adminPwd)}`);
                const data = await res.json();
                if (data.success && usersBody && usersContainer && usersLoading) {
                    usersLoading.classList.add('hidden');
                    usersContainer.classList.remove('hidden');
                    usersBody.innerHTML = '';
                    if (data.users.length === 0) {
                        usersBody.innerHTML = '<tr><td colspan="3" class="px-3 py-4 text-center text-gray-500">No hay usuarios registrados</td></tr>';
                    } else {
                        data.users.forEach((u: any, i: number) => {
                            const isActive = u.is_active !== 0;
                            const hasPwd = !u.is_first_login && u.password_hash !== null;

                            let estadoBadge = '';
                            if (!isActive) {
                                estadoBadge = '<span class="inline-flex items-center gap-1 bg-red-500/20 text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">🔴 Inactivo</span>';
                            } else if (u.is_first_login || !hasPwd) {
                                estadoBadge = '<span class="inline-flex items-center gap-1 bg-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-full">⏳ Sin clave</span>';
                            } else {
                                estadoBadge = '<span class="inline-flex items-center gap-1 bg-green-500/20 text-green-400 text-xs font-bold px-2 py-0.5 rounded-full">✅ Activo</span>';
                            }

                            const rowBg = i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-950';
                            const tr = document.createElement('tr');
                            tr.className = rowBg;
                            tr.dataset.email = u.email;
                            tr.dataset.active = isActive ? '1' : '0';
                            tr.innerHTML = `
                                <td class="px-3 py-2 text-gray-300 text-xs">${u.email}</td>
                                <td class="px-3 py-2 text-center">${estadoBadge}</td>
                                <td class="px-3 py-2 text-center">
                                    <div class="flex items-center justify-center gap-2">
                                        <button class="btnResetUserPwd text-xs bg-amber-600/80 hover:bg-amber-500 text-white font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap" data-email="${u.email}">
                                            🔑 Reset clave
                                        </button>
                                        <button class="btnToggleUser text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${isActive ? 'bg-red-600/80 hover:bg-red-500 text-white' : 'bg-green-600/80 hover:bg-green-500 text-white'}" data-email="${u.email}" data-active="${isActive ? '1' : '0'}">
                                            ${isActive ? '🚫 Desactivar' : '✅ Activar'}
                                        </button>
                                        ${u.email !== adminEmail ? `
                                        <button class="btnDeleteUser text-xs bg-gray-700/80 hover:bg-red-700 text-gray-400 hover:text-white font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap border border-gray-600 hover:border-red-500" data-email="${u.email}">
                                            🗑️ Borrar
                                        </button>` : ''}
                                    </div>
                                </td>
                            `;
                            usersBody.appendChild(tr);
                        });

                        // ── Botones Reset clave
                        usersBody.querySelectorAll('.btnResetUserPwd').forEach(btn => {
                            btn.addEventListener('click', async (e) => {
                                const email = (e.currentTarget as HTMLElement).dataset.email!;
                                if (!confirm(`¿Resetear la clave de ${email}?\nEl usuario deberá crear una nueva contraseña en su próximo acceso.`)) return;
                                try {
                                    const res = await fetch('/api/admin-reset-user', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email, admin_email: adminEmail, admin_password: adminPwd })
                                    });
                                    const data = await res.json();
                                    if (data.success) {
                                        alert(`✅ Clave reseteada. ${email} deberá crear una nueva contraseña.`);
                                        loadUsers();
                                    } else {
                                        alert('Error: ' + (data.error || 'No se pudo resetear'));
                                    }
                                } catch (e) { alert('Error de conexión'); }
                            });
                        });

                        // ── Botones Activar/Desactivar
                        usersBody.querySelectorAll('.btnToggleUser').forEach(btn => {
                            btn.addEventListener('click', async (e) => {
                                const el = e.currentTarget as HTMLElement;
                                const email = el.dataset.email!;
                                const currentlyActive = el.dataset.active === '1';
                                const newState = !currentlyActive;
                                const accion = newState ? 'activar' : 'desactivar';
                                if (!confirm(`¿Quieres ${accion} la cuenta de ${email}?`)) return;
                                try {
                                    const res = await fetch('/api/admin-toggle-user', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email, admin_email: adminEmail, admin_password: adminPwd, is_active: newState })
                                    });
                                    const data = await res.json();
                                    if (data.success) {
                                        alert(`✅ Cuenta ${newState ? 'activada' : 'desactivada'}.`);
                                        loadUsers();
                                    } else {
                                        alert('Error: ' + (data.error || 'No se pudo cambiar'));
                                    }
                                } catch (e) { alert('Error de conexión'); }
                            });
                        });

                        // ── Botones Borrar usuario
                        usersBody.querySelectorAll('.btnDeleteUser').forEach(btn => {
                            btn.addEventListener('click', async (e) => {
                                const email = (e.currentTarget as HTMLElement).dataset.email!;
                                if (!confirm(`⚠️ ¿BORRAR permanentemente la cuenta de ${email}?\n\nEsta acción NO se puede deshacer.`)) return;
                                try {
                                    const res = await fetch('/api/admin-delete-user', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email, admin_email: adminEmail, admin_password: adminPwd })
                                    });
                                    const data = await res.json();
                                    if (data.success) {
                                        alert(`✅ Usuario ${email} borrado permanentemente.`);
                                        loadUsers();
                                    } else {
                                        alert('Error: ' + (data.error || 'No se pudo borrar'));
                                    }
                                } catch (e) { alert('Error de conexión'); }
                            });
                        });
                    }
                }
            } catch (e) {
                if (usersLoading) usersLoading.textContent = 'Error al cargar usuarios';
            }
        };


        const loadLogs = async () => {
            const logsLoading = document.getElementById('logsLoading');
            const logsGrouped = document.getElementById('logsGrouped');
            try {
                const res = await fetch(`/api/admin-logs?email=${encodeURIComponent(adminEmail)}&password=${encodeURIComponent(adminPwd)}`);
                const data = await res.json();
                if (!data.success || !logsGrouped || !logsLoading) return;

                logsLoading.classList.add('hidden');
                logsGrouped.classList.remove('hidden');
                logsGrouped.innerHTML = '';

                const logs: any[] = data.logs || [];

                const parseUA = (ua: string): string => {
                    if (!ua) return 'Desconocido';
                    let device = 'Desktop';
                    if (/Mobile|Android|iPhone/.test(ua)) device = 'Móvil';
                    if (/iPad/.test(ua)) device = 'Tablet';
                    let os = 'Desconocido';
                    if (/Windows/.test(ua)) os = 'Windows';
                    else if (/Mac OS/.test(ua)) os = 'Mac';
                    else if (/Android/.test(ua)) os = 'Android';
                    else if (/iPhone/.test(ua)) os = 'iPhone';
                    else if (/iPad/.test(ua)) os = 'iPad';
                    else if (/Linux/.test(ua)) os = 'Linux';
                    let browser = 'Desconocido';
                    if (/Edg/.test(ua)) browser = 'Edge';
                    else if (/Chrome/.test(ua)) browser = 'Chrome';
                    else if (/Firefox/.test(ua)) browser = 'Firefox';
                    else if (/Safari/.test(ua)) browser = 'Safari';
                    return `${device} · ${os} · ${browser}`;
                };

                const fmtDuration = (ms: number): string => {
                    if (ms < 0) return '-';
                    const totalSec = Math.floor(ms / 1000);
                    const h = Math.floor(totalSec / 3600);
                    const m = Math.floor((totalSec % 3600) / 60);
                    const s = totalSec % 60;
                    if (h > 0) return `${h}h ${m}m`;
                    if (m > 0) return `${m}m ${s}s`;
                    return `${s}s`;
                };

                const actionLabel = (action: string, section: string): { text: string; color: string } => {
                    if (action === 'login') return { text: '🟢 Login', color: 'text-green-400' };
                    if (action === 'logout') return { text: '🔴 Logout', color: 'text-red-400' };
                    if (action === 'enter') return { text: `🟡 ${section || 'Acceso'}`, color: 'text-yellow-400' };
                    return { text: action || '-', color: 'text-gray-400' };
                };

                const logsChron = [...logs].reverse();
                const durMap: Record<string, string> = {};
                const loginStack: Record<string, { id: string; t: number }[]> = {};
                logsChron.forEach((log: any) => {
                    const t = new Date(log.accessed_at).getTime();
                    if (log.action === 'login') {
                        if (!loginStack[log.email]) loginStack[log.email] = [];
                        loginStack[log.email].push({ id: log.id, t });
                    } else if (log.action === 'logout') {
                        const stack = loginStack[log.email];
                        if (stack && stack.length > 0) {
                            const last = stack.pop()!;
                            durMap[last.id] = fmtDuration(t - last.t);
                        }
                    }
                });
                Object.values(loginStack).forEach(stack => {
                    stack.forEach(entry => { durMap[entry.id] = 'Activa'; });
                });

                const grouped: Record<string, any[]> = {};
                logs.forEach((log: any) => {
                    if (!grouped[log.email]) grouped[log.email] = [];
                    grouped[log.email].push(log);
                });

                if (Object.keys(grouped).length === 0) {
                    logsGrouped.innerHTML = '<p class="text-center text-gray-500 py-8 text-sm">No hay registros de acceso</p>';
                    return;
                }

                let groupIndex = 0;
                Object.entries(grouped).forEach(([email, userLogs]) => {
                    const groupId = `logGroup_${groupIndex++}`;

                    const header = document.createElement('div');
                    header.className = 'flex items-center justify-between px-4 py-3 bg-gray-800 cursor-pointer hover:bg-gray-700 border-b border-gray-700 select-none transition-colors';
                    header.innerHTML = `
                        <div class="flex items-center gap-3 flex-1 min-w-0">
                            <span class="text-white font-semibold text-sm truncate">${email}</span>
                            <span class="bg-blue-600/80 text-white text-xs font-bold px-2 py-0.5 rounded-full shrink-0">${userLogs.length}</span>
                        </div>
                        <span id="${groupId}_arrow" class="text-gray-400 text-sm ml-2 transition-transform duration-200 shrink-0">▶</span>
                    `;

                    const detail = document.createElement('div');
                    detail.id = groupId;
                    detail.className = 'hidden overflow-x-auto';

                    const table = document.createElement('table');
                    table.className = 'w-full text-xs';
                    table.innerHTML = `
                        <thead class="bg-gray-900/80">
                            <tr>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Fecha</th>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Hora</th>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Acción</th>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Sección</th>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Dispositivo</th>
                                <th class="px-3 py-2 text-left text-gray-400 font-semibold whitespace-nowrap">Sesión</th>
                            </tr>
                        </thead>
                    `;
                    const tbody = document.createElement('tbody');
                    tbody.className = 'divide-y divide-gray-800';

                    userLogs.forEach((log: any, i: number) => {
                        const dt = new Date(log.accessed_at);
                        const fecha = dt.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' });
                        const hora = dt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                        const { text: actionText, color: actionColor } = actionLabel(log.action, log.section);
                        const device = parseUA(log.user_agent);
                        const dur = log.action === 'login' ? (durMap[log.id] || '—') : '—';
                        const rowBg = i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-950';
                        const tr = document.createElement('tr');
                        tr.className = `${rowBg} hover:bg-gray-800 transition-colors`;
                        tr.innerHTML = `
                            <td class="px-3 py-2 text-gray-400 whitespace-nowrap">${fecha}</td>
                            <td class="px-3 py-2 text-gray-400 whitespace-nowrap">${hora}</td>
                            <td class="px-3 py-2 ${actionColor} font-medium whitespace-nowrap">${actionText}</td>
                            <td class="px-3 py-2 text-gray-500 whitespace-nowrap">${log.section || '—'}</td>
                            <td class="px-3 py-2 text-gray-500 whitespace-nowrap">${device}</td>
                            <td class="px-3 py-2 text-blue-400 font-medium whitespace-nowrap">${dur}</td>
                        `;
                        tbody.appendChild(tr);
                    });

                    table.appendChild(tbody);
                    detail.appendChild(table);

                    let isExpanded = false;
                    header.addEventListener('click', () => {
                        isExpanded = !isExpanded;
                        detail.classList.toggle('hidden', !isExpanded);
                        const arrow = document.getElementById(`${groupId}_arrow`);
                        if (arrow) arrow.style.transform = isExpanded ? 'rotate(90deg)' : '';
                    });

                    logsGrouped.appendChild(header);
                    logsGrouped.appendChild(detail);
                });

            } catch (e) {
                if (logsLoading) logsLoading.textContent = 'Error al cargar logs';
            }
        };

        const setupOrphansUI = () => {
            const btnCheck = document.getElementById('btnCheckOrphans');
            const resultDiv = document.getElementById('orphansResult');
            if (!btnCheck || !resultDiv) return;

            btnCheck.addEventListener('click', async () => {
                const btnText = btnCheck.querySelector('h4')!;
                const originalText = btnText.textContent;
                btnText.textContent = '⏳ Escaneando... (puede tardar)';
                (btnCheck as HTMLButtonElement).disabled = true;
                resultDiv.classList.add('hidden');

                try {
                    const res = await fetch(`/api/r2-orphans?email=${encodeURIComponent(adminEmail)}&password=${encodeURIComponent(adminPwd)}`);
                    const data = await res.json();
                    
                    if (data.success) {
                        if (data.total === 0) {
                            resultDiv.innerHTML = '<div class="bg-green-500/20 text-green-400 p-3 rounded-lg text-sm text-center">✅ No se encontraron fotos perdidas. Todo está sincronizado.</div>';
                        } else {
                            // Construir UI de huérfanos
                            let html = `<div class="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl">`;
                            html += `<p class="text-amber-400 text-sm font-bold mb-2">⚠️ Se encontraron ${data.total} fotos perdidas</p>`;
                            html += `<p class="text-gray-400 text-xs mb-4">A continuación, selecciona a qué test pertenece cada foto y pulsa "Recuperar seleccionadas".</p>`;
                            
                            html += `<div class="max-h-96 overflow-y-auto pr-2 flex flex-col gap-3 mb-4">`;
                            
                            data.orphans.forEach((o: any, idx: number) => {
                                html += `
                                <div class="bg-gray-800 rounded-lg p-2 flex gap-3 items-center border border-gray-700 orphan-item" data-key="${o.key}">
                                    <div class="w-16 h-16 shrink-0 bg-black rounded overflow-hidden cursor-pointer" onclick="window.open('${o.url}', '_blank')">
                                        <img src="${o.url}" class="w-full h-full object-cover" />
                                    </div>
                                    <div class="flex-1 min-w-0">
                                        <p class="text-[10px] text-gray-500 truncate mb-1" title="${o.key}">${o.key.split('-').pop() || o.key}</p>
                                        <select class="orphan-select w-full bg-gray-900 border border-gray-600 text-white text-xs rounded p-1.5 focus:border-amber-500 outline-none">
                                            <option value="">Ignorar (no recuperar)</option>
                                            ${ALL_FOLDERS.map(f => `<option value="${f}">${f}</option>`).join('')}
                                        </select>
                                    </div>
                                </div>`;
                            });
                            
                            html += `</div>`;
                            html += `<button id="btnRecoverOrphans" class="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-lg transition-colors text-sm shadow-lg active:scale-95">Recuperar Fotos Asignadas</button>`;
                            html += `</div>`;
                            
                            resultDiv.innerHTML = html;
                            
                            // Evento para el botón de recuperar
                            setTimeout(() => {
                                document.getElementById('btnRecoverOrphans')?.addEventListener('click', async (e) => {
                                    const btn = e.target as HTMLButtonElement;
                                    
                                    const assignments: {key: string, folder: string}[] = [];
                                    document.querySelectorAll('.orphan-item').forEach(el => {
                                        const key = (el as HTMLElement).dataset.key;
                                        const select = el.querySelector('.orphan-select') as HTMLSelectElement;
                                        if (key && select.value) {
                                            assignments.push({ key, folder: select.value });
                                        }
                                    });
                                    
                                    if (assignments.length === 0) {
                                        return alert('Debes seleccionar al menos una carpeta para recuperar.');
                                    }
                                    
                                    btn.textContent = '⏳ Recuperando...';
                                    btn.disabled = true;
                                    
                                    try {
                                        const rRes = await fetch('/api/recover-all-orphans', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                admin_email: adminEmail,
                                                admin_password: adminPwd,
                                                assignments
                                            })
                                        });
                                        const rData = await rRes.json();
                                        
                                        if (rData.success) {
                                            alert(`✅ Recuperadas: ${rData.recovered}\n❌ Omitidas/Error: ${rData.skipped}`);
                                            btnCheck.click(); // Re-escanear
                                        } else {
                                            alert('Error: ' + (rData.error || 'Desconocido'));
                                        }
                                    } catch (err) {
                                        alert('Error de red');
                                    } finally {
                                        btn.textContent = 'Recuperar Fotos Asignadas';
                                        btn.disabled = false;
                                    }
                                });
                            }, 100);
                        }
                        resultDiv.classList.remove('hidden');
                    } else {
                        alert('Error al escanear: ' + (data.error || 'Desconocido'));
                    }
                } catch (e) {
                    alert('Error de conexión');
                } finally {
                    btnText.textContent = originalText;
                    (btnCheck as HTMLButtonElement).disabled = false;
                }
            });
        };

        loadUsers();
        loadLogs();
        setupOrphansUI();
    }

    // ── DASHBOARD ─────────────────────────────────────────────────────────────
    if (viewName === 'dashboard') {
        const greeting = document.getElementById('userGreeting');
        if (greeting && state.user?.email) greeting.textContent = `Sesión: ${state.user.email}`;

        const course = (state as any).activeCourse;
        const titleText = course === 'cap-comun' ? 'CAP - Parte Común' : (course === 'cap-especifica' ? 'CAP - Parte Específica' : '¡A por el Apto!');
        const mobileTitle = document.getElementById('dashboardMobileTitle');
        if (mobileTitle) mobileTitle.textContent = titleText;
        const desktopTitle = document.getElementById('dashboardDesktopTitle');
        if (desktopTitle) desktopTitle.textContent = titleText;

        const mobilePreguntasTotales = document.getElementById('mobilePreguntasTotales');
        if (mobilePreguntasTotales) {
            if (course === 'cap-comun' || course === 'cap-especifica') {
                mobilePreguntasTotales.style.display = 'none';
            } else {
                mobilePreguntasTotales.style.display = 'flex';
            }
        }

        const toggleLoading = (show: boolean) => {
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) overlay.className = show
                ? 'absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center'
                : 'absolute inset-0 bg-black/80 z-50 flex-col items-center justify-center hidden';
        };

        const buildFolderGrid = async () => {
            let counts: Record<string, number> = {};
            let total = 0;
            try {
                const res = await fetch('/api/gallery');
                const data = await res.json();
                if (data.success) {
                    total = data.questions.length;
                    data.questions.forEach((q: any) => {
                        counts[q.folder] = (counts[q.folder] || 0) + 1;
                    });
                }
            } catch (e) { /* silencioso */ }

            updateTotalQuestionsUI(total);

            const grid = document.getElementById('folderGrid');
            if (!grid) return;
            grid.innerHTML = '';

            const course = (state as any).activeCourse;
            
            if (course === 'cap') {
                const addCapBlock = (title: string, colorClass: string, prefix: string) => {
                    const blockHeader = document.createElement('div');
                    blockHeader.className = `text-[10px] font-bold tracking-wider uppercase mb-2 mt-4 px-1 text-${colorClass}-400`;
                    blockHeader.textContent = title;
                    grid.appendChild(blockHeader);
                    
                    const detailsWrapper = document.createElement('details');
                    detailsWrapper.className = 'simulacros-dropdown w-full mb-2';
                    
                    const simBtn = document.createElement('summary');
                    simBtn.className = `relative flex items-center justify-between rounded-lg px-3 py-2 text-left transition-all w-full min-h-[40px] cursor-pointer bg-${colorClass}-500/20 text-${colorClass}-400 border border-${colorClass}-500/40 list-none`;
                    if (prefix === 'Global') {
                        simBtn.className = 'relative flex items-center justify-between rounded-lg px-3 py-2 text-left transition-all w-full min-h-[40px] cursor-pointer bg-yellow-400 text-black animate-pulse shadow-[0_0_15px_rgba(250,204,21,0.5)] border border-yellow-500 list-none';
                    }
                    simBtn.innerHTML = `<span class="text-sm font-extrabold leading-tight truncate flex-1 pr-1">🎓 Simulacro ${prefix}</span><span class="dropdown-arrow text-[10px]">▼</span>`;
                    detailsWrapper.appendChild(simBtn);

                    const simGrid = document.createElement('div');
                    simGrid.className = 'grid grid-cols-2 gap-2 mt-2';
                    
                    const allBtn = document.createElement('button');
                    allBtn.dataset.folder = `Simulacro CAP ${prefix}`;
                    allBtn.className = `col-span-2 relative flex items-center justify-center rounded-lg px-2 py-2 text-center transition-all w-full bg-${colorClass}-500/20 border border-${colorClass}-500/50 text-${colorClass}-400 hover:bg-${colorClass}-500/30 text-xs font-bold`;
                    if (prefix === 'Global') {
                        allBtn.className = `col-span-2 relative flex items-center justify-center rounded-lg px-2 py-2 text-center transition-all w-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30 text-xs font-bold`;
                    }
                    allBtn.innerHTML = `Todas las Preg.`;
                    allBtn.addEventListener('click', () => {
                        state.currentFolder = `Simulacro CAP ${prefix}`;
                        const modal = document.getElementById('folderModal');
                        const modalTitle = document.getElementById('modalFolderName');
                        if (modal && modalTitle) {
                            modalTitle.textContent = `Simulacro ${prefix}`;
                            modal.classList.remove('hidden');
                            modal.classList.add('flex');
                        }
                    });
                    simGrid.appendChild(allBtn);

                    [25, 50, 75, 100].forEach(num => {
                        const btn = document.createElement('button');
                        btn.dataset.folder = `Simulacro CAP ${prefix} ${num}`;
                        btn.className = `relative flex items-center justify-center rounded-lg px-2 py-2 text-center transition-all w-full bg-${colorClass}-500/10 border border-${colorClass}-500/30 text-${colorClass}-400 hover:bg-${colorClass}-500/20 text-xs font-semibold`;
                        btn.innerHTML = `${num} Preg.`;
                        btn.addEventListener('click', () => {
                            state.currentFolder = `Simulacro CAP ${prefix} ${num}`;
                            const modal = document.getElementById('folderModal');
                            const modalTitle = document.getElementById('modalFolderName');
                            if (modal && modalTitle) {
                                modalTitle.textContent = `${num} Preguntas`;
                                modal.classList.remove('hidden');
                                modal.classList.add('flex');
                            }
                        });
                        simGrid.appendChild(btn);
                    });
                    detailsWrapper.appendChild(simGrid);
                    grid.appendChild(detailsWrapper);
                };

                addCapBlock('Globales', 'yellow', 'Global');
                addCapBlock('Comunes', 'green', 'Común');
                addCapBlock('Específicos', 'orange', 'Específica');
            } else {
                const detailsWrapper = document.createElement('details');
                detailsWrapper.className = 'simulacros-dropdown w-full mb-4 mt-4';
                
                const simulacroBtn = document.createElement('summary');
                simulacroBtn.className = 'relative flex items-center justify-between rounded-lg px-3 py-2 text-left transition-all w-full min-h-[40px] cursor-pointer bg-yellow-400 text-black animate-pulse shadow-[0_0_15px_rgba(250,204,21,0.5)] border border-yellow-500 list-none';
                simulacroBtn.innerHTML = '<span class="text-sm font-extrabold leading-tight truncate flex-1 pr-1">🎓 Simulacro de Examen</span><span class="dropdown-arrow text-[10px]">▼</span>';
                detailsWrapper.appendChild(simulacroBtn);

                const simGrid = document.createElement('div');
                simGrid.className = 'grid grid-cols-2 gap-2 mt-2';
                
                const allBtn = document.createElement('button');
                allBtn.dataset.folder = 'Simulacro de Examen';
                allBtn.className = 'col-span-2 relative flex items-center justify-center rounded-lg px-2 py-2 text-center transition-all w-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30 text-xs font-bold';
                allBtn.innerHTML = 'Todas las Preg.';
                allBtn.addEventListener('click', () => {
                    state.currentFolder = 'Simulacro de Examen';
                    const modal = document.getElementById('folderModal');
                    const modalTitle = document.getElementById('modalFolderName');
                    if (modal && modalTitle) {
                        modalTitle.textContent = 'Simulacro de Examen';
                        modal.classList.remove('hidden');
                        modal.classList.add('flex');
                    }
                });
                simGrid.appendChild(allBtn);

                [25, 50, 75, 100].forEach(num => {
                    const btn = document.createElement('button');
                    btn.dataset.folder = `Simulacro ${num}`;
                    btn.className = 'relative flex items-center justify-center rounded-lg px-2 py-2 text-center transition-all w-full bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 text-xs font-semibold';
                    btn.innerHTML = `${num} Preg.`;
                    btn.addEventListener('click', () => {
                        state.currentFolder = `Simulacro ${num}`;
                        const modal = document.getElementById('folderModal');
                        const modalTitle = document.getElementById('modalFolderName');
                        if (modal && modalTitle) {
                            modalTitle.textContent = `${num} Preguntas`;
                            modal.classList.remove('hidden');
                            modal.classList.add('flex');
                        }
                    });
                    simGrid.appendChild(btn);
                });
                detailsWrapper.appendChild(simGrid);
                grid.appendChild(detailsWrapper);
            }
            const activeFolders = course === 'cap' ? CAP_FOLDERS : FOLDERS;
            activeFolders.forEach(f => {
                if (course === 'cap') {
                    if (f === CAP_COMUN_FOLDERS[0]) {
                        const title = document.createElement('div');
                        title.className = 'text-xs font-bold text-gray-400 uppercase tracking-wider mt-4 mb-2 pl-1';
                        title.textContent = 'Parte Común';
                        grid.appendChild(title);
                    }
                    if (f === CAP_ESPECIFICA_FOLDERS[0]) {
                        const title = document.createElement('div');
                        title.className = 'text-xs font-bold text-gray-400 uppercase tracking-wider mt-4 mb-2 pl-1';
                        title.textContent = 'Parte Específica';
                        grid.appendChild(title);
                    }
                }
                const count = counts[f] || 0;
                const isEmpty = count === 0;
                const btn = document.createElement('button');
                btn.dataset.folder = f;
                btn.className = [
                    'relative flex items-center justify-between rounded-lg px-2 py-1 text-left transition-all w-full h-10 overflow-hidden',
                    isEmpty
                        ? 'bg-gray-900 border-2 border-red-500 text-red-400 animate-pulse hover:animate-none hover:border-red-400'
                        : 'bg-gray-800 border border-gray-600 text-white hover:bg-gray-700 hover:border-primary'
                ].join(' ');
                btn.innerHTML = `
                    <span class="text-xs font-semibold leading-tight truncate flex-1 pr-1">${f}</span>
                    <span class="text-xs shrink-0 ${isEmpty ? 'text-red-500' : 'text-gray-500'}">(${count})</span>
                `;
                btn.addEventListener('click', () => {
                    state.currentFolder = f;
                    const modal = document.getElementById('folderModal');
                    const modalTitle = document.getElementById('modalFolderName');
                    if (modal && modalTitle) {
                        modalTitle.textContent = f;
                        modal.classList.remove('hidden');
                        modal.classList.add('flex');
                    }
                });
                grid.appendChild(btn);
            });

            // Actualizar contadores en sidebar de desktop
            if (isDesktop()) updateSidebarCounts(counts);
        };

        buildFolderGrid();

        // En desktop: cargar progreso en sidebar al entrar
        if (isDesktop()) {
            // Ya no se carga updateSidebarProgress
        }

        // Restringir "Subir Captura" solo al admin
        const isAdmin = state.user?.email === 'ncarrillok@gmail.com';
        const uploadBtn = document.getElementById('modalBtnUpload');
        const testBtn = document.getElementById('modalBtnTest');
        const modalGrid = document.getElementById('modalBtnGrid');
        if (!isAdmin && uploadBtn && testBtn && modalGrid) {
            uploadBtn.classList.add('hidden');
            modalGrid.className = 'grid grid-cols-1 gap-3 mb-4';
            testBtn.className = 'w-full bg-primary hover:bg-blue-600 text-white font-bold py-4 rounded-xl flex flex-col items-center gap-2 transition-all active:scale-95';
        }

        const closeModal = () => {
            const modal = document.getElementById('folderModal');
            if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
        };

        document.getElementById('folderModal')?.addEventListener('click', (e) => {
            if (e.target === document.getElementById('folderModal')) closeModal();
        });
        document.getElementById('modalBtnClose')?.addEventListener('click', closeModal);

        document.getElementById('modalBtnUpload')?.addEventListener('click', () => {
            closeModal();
            document.getElementById('photoUpload')?.click();
        });

        document.getElementById('modalBtnTest')?.addEventListener('click', () => {
            closeModal();
            render('review');
        });

        const handleUpload = async (e: any) => {
            const files = Array.from(e.target.files) as File[];
            if (files.length === 0) return;
            const folder = state.currentFolder;
            if (!folder) return alert('Selecciona una carpeta primero');
            toggleLoading(true);
            try {
                for (let i = 0; i < files.length; i++) {
                    const formData = new FormData();
                    formData.append('file', files[i]);
                    formData.append('email', state.user?.email || 'shared');
                    formData.append('folder', folder);
                    await fetch('/api/upload-frame', { method: 'POST', body: formData });
                }
                await loadProgress();
                await buildFolderGrid();
                alert(`Subidas ${files.length} imágenes a ${folder}`);
            } catch (err: any) { alert('Error: ' + err); }
            finally { toggleLoading(false); e.target.value = ''; }
        };

        document.getElementById('photoUpload')?.addEventListener('change', handleUpload);

        document.getElementById('btnLogout')?.addEventListener('click', async () => {
            await logActivity(state.user?.email || '', 'logout', 'carnet-c');
            state.user = null;
            state.userPassword = '';
            render('login');
        });
        document.getElementById('btnBackToHome')?.addEventListener('click', () => {
            render('home');
        });
        updateProgressBar();
    }

    // ── GALLERY ───────────────────────────────────────────────────────────────
    if (viewName === 'gallery') {
        document.getElementById('btnBackToDashFromGallery')?.addEventListener('click', () => {
            const origin = (state as any).galleryFrom || 'dashboard';
            (state as any).galleryFrom = '';
            render(origin);
        });
        const container = document.getElementById('galleryContainer');
        const emptyMsg = document.getElementById('galleryEmpty');

        // ── Lightbox state
        let lightboxItems: { url: string; folder: string }[] = [];
        let lightboxIndex = 0;

        const lightbox = document.getElementById('galleryLightbox') as HTMLElement;
        const lbImg = document.getElementById('lightboxImg') as HTMLImageElement;
        const lbCounter = document.getElementById('lightboxCounter') as HTMLElement;
        const lbFolder = document.getElementById('lightboxFolder') as HTMLElement;

        const openLightbox = (index: number) => {
            lightboxIndex = index;
            const item = lightboxItems[lightboxIndex];
            lbImg.src = item.url;
            lbFolder.textContent = item.folder;
            lbCounter.textContent = `${lightboxIndex + 1} / ${lightboxItems.length}`;
            lightbox.classList.remove('hidden');
            lightbox.classList.add('flex');
        };

        const closeLightbox = () => {
            lightbox.classList.add('hidden');
            lightbox.classList.remove('flex');
        };

        const showPrev = () => {
            if (lightboxIndex > 0) openLightbox(lightboxIndex - 1);
        };
        const showNext = () => {
            if (lightboxIndex < lightboxItems.length - 1) openLightbox(lightboxIndex + 1);
        };

        document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
        document.getElementById('lightboxPrev')?.addEventListener('click', showPrev);
        document.getElementById('lightboxNext')?.addEventListener('click', showNext);

        // Cerrar al hacer clic en el fondo
        lightbox?.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        // Teclado
        const lbKeyHandler = (e: KeyboardEvent) => {
            if (lightbox.classList.contains('hidden')) return;
            if (e.key === 'ArrowRight') showNext();
            else if (e.key === 'ArrowLeft') showPrev();
            else if (e.key === 'Escape') closeLightbox();
        };
        document.addEventListener('keydown', lbKeyHandler);

        const loadGallery = async () => {
            try {
                const res = await fetch('/api/gallery');
                const data = await res.json();
                if (data.success && data.questions.length > 0) {
                    emptyMsg?.classList.add('hidden');
                    container!.innerHTML = '';
                    lightboxItems = []; // reset lightbox items

                    const grouped: Record<string, any[]> = {};
                    data.questions.forEach((q: any) => {
                        if (!grouped[q.folder]) grouped[q.folder] = [];
                        grouped[q.folder].push(q);
                    });
                    
                    const renderGroup = (title: string, folderList: string[]) => {
                        const activeFolders = folderList.filter(f => grouped[f] && grouped[f].length > 0);
                        if (activeFolders.length === 0) return;
                        
                        const groupHeader = document.createElement('div');
                        groupHeader.className = 'col-span-2 mt-8 mb-4 px-1';
                        groupHeader.innerHTML = `
                            <h2 class="text-lg font-bold text-white tracking-wide uppercase">${title}</h2>
                            <div class="h-1 bg-blue-500 w-16 rounded mt-1"></div>
                        `;
                        container!.appendChild(groupHeader);
                        
                        activeFolders.forEach(folder => {
                            const items = grouped[folder];
                            const header = document.createElement('div');
                            header.className = 'col-span-2 mt-4 mb-1 px-1';
                            header.innerHTML = `
                                <div class="flex items-center gap-2">
                                    <span class="text-white font-bold text-sm">${folder}</span>
                                    <span class="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">(${items.length})</span>
                                </div>
                                <div class="h-px bg-gray-700 mt-1"></div>
                            `;
                            container!.appendChild(header);
                            const grid = document.createElement('div');
                            grid.className = 'col-span-2 grid grid-cols-10 gap-1';
                            items.forEach((q: any) => {
                                const globalIndex = lightboxItems.length;
                                lightboxItems.push({ url: q.image_url, folder });

                                const div = document.createElement('div');
                                div.className = 'relative bg-gray-800 rounded overflow-hidden h-16 cursor-pointer group';
                                div.innerHTML = `
                                    <img src="${q.image_url}" class="w-full h-full object-cover group-hover:opacity-80 transition-opacity">
                                    <button class="absolute top-0 right-0 bg-red-600 text-white rounded-bl w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity" onclick="deleteImage('${q.id}')">✕</button>
                                `;
                                div.querySelector('img')?.addEventListener('click', () => openLightbox(globalIndex));
                                grid.appendChild(div);
                            });
                            container!.appendChild(grid);
                        });
                    };

                    renderGroup('Carnet C', FOLDERS);
                    renderGroup('CAP - Parte Común', CAP_COMUN_FOLDERS);
                    renderGroup('CAP - Parte Específica', CAP_ESPECIFICA_FOLDERS);

                    const allKnown = [...FOLDERS, ...CAP_COMUN_FOLDERS, ...CAP_ESPECIFICA_FOLDERS];
                    const others = Object.keys(grouped).filter(f => !allKnown.includes(f));
                    if (others.length > 0) {
                        renderGroup('Otros / Sin clasificar', others);
                    }
                } else {
                    emptyMsg?.classList.remove('hidden');
                }
            } catch (e) { console.error(e); }
        };

        (window as any).deleteImage = async (id: string) => {
            if (confirm("¿Seguro que quieres borrar esta imagen?")) {
                await fetch(`/api/question?id=${id}`, { method: 'DELETE' });
                closeLightbox();
                loadGallery();
            }
        };

        loadGallery();
    }


    // ── REVIEW ────────────────────────────────────────────────────────────────
    if (viewName === 'review') {
        let allQuestions: any[] = [];
        let currentIndex = 0;
        const contentDiv = document.getElementById('reviewContent');
        const emptyDiv = document.getElementById('reviewEmptyState');
        const navBar = document.getElementById('navigationBar');
        const img = document.getElementById('flashcardImage') as HTMLImageElement;
        const title = document.getElementById('reviewFolderTitle');
        if (title) title.textContent = state.currentFolder || 'Todas las carpetas';
        const goBack = () => { loadProgress().then(() => render('dashboard')); };
        const updateCounter = (index: number, total: number) => {
            const txt = `${index + 1} / ${total}`;
            const headerCounter = document.getElementById('reviewCounter');
            const navCounter = document.getElementById('navCounter');
            const navProgressBar = document.getElementById('navProgressBar');
            const navPercent = document.getElementById('navPercent');

            if (headerCounter) headerCounter.textContent = txt;
            if (navCounter) navCounter.textContent = txt;

            if (navProgressBar && navPercent) {
                const percent = total > 0 ? Math.round(((index + 1) / total) * 100) : 0;
                navProgressBar.style.width = `${percent}%`;
                navPercent.textContent = `${percent}%`;

                if (percent === 100 && total > 0) {
                    showTestCompletedModal();
                }
            }
        };

        let testCompletedTimer: any;
        const closeTestCompletedModal = () => {
            if (testCompletedTimer) clearTimeout(testCompletedTimer);
            const modal = document.getElementById('testCompletedModal');
            const content = document.getElementById('testCompletedContent');
            if (content) {
                content.classList.remove('scale-100', 'opacity-100');
                content.classList.add('scale-95', 'opacity-0');
            }
            setTimeout(() => {
                if (modal) modal.classList.add('hidden');
                goBack();
            }, 300);
        };

        const showTestCompletedModal = () => {
            const modal = document.getElementById('testCompletedModal');
            const content = document.getElementById('testCompletedContent');
            if (modal && content) {
                modal.classList.remove('hidden');
                setTimeout(() => {
                    content.classList.remove('scale-95', 'opacity-0');
                    content.classList.add('scale-100', 'opacity-100');
                }, 10);
                testCompletedTimer = setTimeout(closeTestCompletedModal, 5000);
            }
        };

        document.getElementById('btnTestCompletedClose')?.addEventListener('click', closeTestCompletedModal);
        const showQuestion = (index: number) => {
            if (index < 0 || index >= allQuestions.length) return;
            img.src = allQuestions[index].image_url;
            
            const moduleNameEl = document.getElementById('questionModuleName');
            if (moduleNameEl) {
                moduleNameEl.textContent = allQuestions[index].folder || '';
            }
            
            updateCounter(index, allQuestions.length);
        };
        document.getElementById('btnPrevImage')?.addEventListener('click', () => {
            if (currentIndex > 0) { currentIndex--; showQuestion(currentIndex); }
        });
        document.getElementById('btnNextImage')?.addEventListener('click', () => {
            if (currentIndex < allQuestions.length - 1) { currentIndex++; showQuestion(currentIndex); }
        });
        // Navegación con teclado en desktop
        const keyHandler = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                if (currentIndex < allQuestions.length - 1) { currentIndex++; showQuestion(currentIndex); }
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                if (currentIndex > 0) { currentIndex--; showQuestion(currentIndex); }
            }
        };
        document.addEventListener('keydown', keyHandler);
        const loadQuestions = async () => {
            try {
                const res = await fetch('/api/gallery');
                const data = await res.json();
                if (data.success) {
                    if (isDesktop()) {
                        let counts: Record<string, number> = {};
                        data.questions.forEach((q: any) => {
                            counts[q.folder] = (counts[q.folder] || 0) + 1;
                        });
                        updateSidebarCounts(counts);
                        updateTotalQuestionsUI(data.questions.length);
                    }

                    if (data.questions.length > 0) {
                        if (state.currentFolder?.startsWith('Simulacro')) {
                            let sourceQuestions = data.questions;
                            if (state.currentFolder.includes('CAP Común')) {
                                sourceQuestions = sourceQuestions.filter((q: any) => CAP_COMUN_FOLDERS.includes(q.folder));
                            } else if (state.currentFolder.includes('CAP Específica')) {
                                sourceQuestions = sourceQuestions.filter((q: any) => CAP_ESPECIFICA_FOLDERS.includes(q.folder));
                            } else if (state.currentFolder.includes('CAP Global')) {
                                sourceQuestions = sourceQuestions.filter((q: any) => CAP_FOLDERS.includes(q.folder));
                            }

                            if (state.currentFolder === 'Simulacro de Examen' || state.currentFolder.endsWith('Global') || state.currentFolder.endsWith('Común') || state.currentFolder.endsWith('Específica')) {
                                allQuestions = [...sourceQuestions].sort(() => Math.random() - 0.5);
                            } else {
                                const parts = state.currentFolder.split(' ');
                                const count = parseInt(parts[parts.length - 1]);
                                allQuestions = [...sourceQuestions].sort(() => Math.random() - 0.5).slice(0, count);
                            }
                        } else {
                            allQuestions = data.questions.filter((q: any) => q.folder === state.currentFolder);
                        }
                    }
                }
                if (allQuestions.length > 0) {
                    currentIndex = 0;
                    showQuestion(currentIndex);
                    contentDiv?.classList.remove('hidden');
                    contentDiv?.classList.add('flex');
                    navBar?.classList.remove('hidden');
                    navBar?.classList.add('flex');
                    emptyDiv?.classList.add('hidden');
                    // Resaltar en sidebar
                    if (isDesktop()) highlightSidebarFolder(state.currentFolder);
                } else {
                    contentDiv?.classList.add('hidden');
                    navBar?.classList.add('hidden');
                    emptyDiv?.classList.remove('hidden');
                }
            } catch (e) { console.error(e); }
        };
        // Limpiar keyHandler al salir
        const origGoBack = goBack;
        document.getElementById('btnBackToDash')?.addEventListener('click', () => {
            document.removeEventListener('keydown', keyHandler);
            origGoBack();
        });
        document.getElementById('btnEmptyBack')?.addEventListener('click', () => {
            document.removeEventListener('keydown', keyHandler);
            origGoBack();
        });
        loadQuestions();
    }
};

// ─── Progress ─────────────────────────────────────────────────────────────────
const loadProgress = async () => {
    try {
        const res = await fetch('/api/progress-stats');
        const data = await res.json();
        if (data.success && data.daily) {
            state.progress.reviewed = data.daily.questions_reviewed_count || 0;
            state.progress.target = data.daily.target_questions_count || 50;
        }
    } catch (e) { console.error("Error loading progress", e); }
};

const updateProgressBar = () => {
    // Ya no se usa la barra de progreso
};

// ─── Init: siempre arranca en login por defecto ──────────────────────────────
const initApp = () => {
    const saved = localStorage.getItem('carnet_app_state');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (data.user) {
                state.user = data.user;
                state.userPassword = data.userPassword || '';
                state.currentFolder = data.currentFolder || '';
                const viewName = data.viewName || 'home';
                if (views[viewName as keyof typeof views]) {
                    render(viewName as keyof typeof views);
                    return;
                }
            }
        } catch (e) { }
    }
    render('login');
};
window.addEventListener('DOMContentLoaded', initApp);
