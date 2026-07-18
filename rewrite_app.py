import re

app_content = """// Estado global de la aplicación
const state = {
    user: null as any,
    progress: { reviewed: 0, target: 0 },
    currentFolder: ''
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

// Vistas
const views = {
    login: `
        <div class="flex flex-col items-center justify-center h-full p-6">
            <h1 class="text-3xl font-bold mb-8 text-primary">Carnet C Pro</h1>
            <input type="email" id="email" placeholder="Tu email" class="w-full max-w-sm px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-primary text-white mb-4">
            <button id="btnLogin" class="w-full max-w-sm bg-primary hover:bg-blue-600 font-bold py-3 px-4 rounded-lg transition-colors">Entrar</button>
        </div>
    `,
    onboarding: `
        <div class="flex flex-col items-center justify-center h-full p-6">
            <h2 class="text-2xl font-bold mb-6">Configura tu Smart Sprint</h2>
            <label class="w-full max-w-sm text-sm text-gray-400 mb-2">Fecha del examen:</label>
            <input type="date" id="examDate" class="w-full max-w-sm px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-primary text-white mb-6">
            <label class="w-full max-w-sm text-sm text-gray-400 mb-2">Disponibilidad:</label>
            <select id="availability" class="w-full max-w-sm px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-primary text-white mb-8">
                <option value="total">Total (Dedicación exclusiva)</option>
                <option value="high">Alta (Trabajo o estudio)</option>
                <option value="low">Baja (Trabajo y estudio)</option>
            </select>
            <button id="btnSaveOnboarding" class="w-full max-w-sm bg-primary hover:bg-blue-600 font-bold py-3 px-4 rounded-lg transition-colors">Empezar a Estudiar</button>
        </div>
    `,
    dashboard: `
        <div class="flex flex-col h-full relative">
            <div id="loadingOverlay" class="absolute inset-0 bg-black/80 z-50 flex-col items-center justify-center hidden">
                <div class="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mb-4"></div>
                <p class="text-white font-semibold animate-pulse">Procesando imagen...</p>
            </div>
            <div class="flex-1 p-6 flex flex-col items-center justify-start relative pt-12 overflow-y-auto pb-24">
                <button id="btnLogout" class="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm">
                    Salir
                </button>
                
                <h2 class="text-2xl font-bold mb-2">¡A por el Apto!</h2>
                
                <div class="grid grid-cols-1 gap-4 w-full max-w-sm mt-6">
                    
                    <div class="bg-gray-800 border border-gray-700 p-4 rounded-xl shadow-md">
                        <label class="block text-sm text-gray-400 mb-2">Carpeta actual:</label>
                        <select id="folderSelect" class="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:border-primary text-white mb-4">
                            <!-- Options generated dynamically -->
                        </select>

                        <!-- Botón Subir Captura -->
                        <button id="btnUploadPhoto" class="w-full bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-lg flex items-center gap-4 transition-all mb-2">
                            <div class="text-left flex-1">
                                <h3 class="font-bold text-md">Subir Captura aquí</h3>
                            </div>
                        </button>
                        
                        <!-- Botón Hacer Test -->
                        <button id="btnTakeTest" class="w-full bg-primary hover:bg-blue-600 text-white p-3 rounded-lg flex items-center gap-4 transition-all">
                            <div class="text-left flex-1">
                                <h3 class="font-bold text-md">Practicar Test</h3>
                            </div>
                        </button>
                    </div>

                    <!-- Botón Galería -->
                    <button id="btnGallery" class="bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl flex items-center gap-4 transition-all shadow-lg mt-4">
                        <div class="text-left flex-1">
                            <h3 class="font-bold text-lg">Galería Completa</h3>
                            <p class="text-xs text-indigo-200">Ver y gestionar todas las imágenes</p>
                        </div>
                    </button>
                </div>
                <input type="file" id="photoUpload" accept="image/*" multiple class="hidden">
            </div>
            
            <div class="w-full bg-gray-900 border-t border-gray-800 p-4 fixed bottom-0">
                <div class="flex justify-between text-sm mb-2">
                    <span>Objetivo Diario</span>
                    <span id="progressText" class="font-bold">0 / 0</span>
                </div>
                <div class="w-full bg-gray-700 rounded-full h-3">
                    <div id="progressBar" class="bg-primary h-3 rounded-full transition-all duration-500" style="width: 0%"></div>
                </div>
            </div>
        </div>
    `,
    gallery: `
        <div class="flex flex-col h-full relative overflow-hidden bg-black">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between shrink-0 shadow-lg relative z-10">
                <button id="btnBackToDashFromGallery" class="text-primary font-bold flex items-center gap-2">
                    &larr; Menú
                </button>
                <h2 class="text-xl font-bold">Galería</h2>
                <div class="w-8"></div>
            </div>
            <div class="flex-1 overflow-y-auto p-4">
                <div id="galleryContainer" class="grid grid-cols-2 gap-4">
                    <!-- Imágenes -->
                </div>
                <div id="galleryEmpty" class="hidden text-center text-gray-500 mt-10">No hay imágenes.</div>
            </div>
        </div>
    `,
    review: `
        <div class="flex flex-col h-full relative overflow-hidden bg-black">
            <div class="w-full bg-gray-900 p-4 flex items-center justify-between shrink-0 shadow-lg relative z-10">
                <button id="btnBackToDash" class="text-primary font-bold flex items-center gap-2">
                    &larr; Menú
                </button>
                <h2 id="reviewFolderTitle" class="text-sm font-bold text-gray-400 truncate w-32 text-center">Test</h2>
                <div class="w-16"></div>
            </div>
            <div id="reviewContent" class="h-full w-full flex flex-col hidden overflow-y-auto pb-24">
                <div id="imageContainer" class="w-full flex-1 flex flex-col items-center justify-center p-2">
                    <img id="flashcardImage" src="" class="w-full h-full object-contain rounded-lg">
                </div>
            </div>
            
            <div id="reviewEmptyState" class="h-full w-full flex flex-col items-center justify-center p-6 text-center">
                <h2 class="text-2xl font-bold mb-4 text-white">¡No hay imágenes!</h2>
                <p class="text-gray-400 mb-8 max-w-xs">No tienes preguntas en esta carpeta o ya las has repasado todas.</p>
                <button id="btnEmptyBack" class="w-full max-w-sm bg-primary hover:bg-blue-600 font-bold py-3 px-4 rounded-lg transition-colors">Volver al Menú</button>
            </div>
            
            <div id="navigationBar" class="w-full bg-gray-900 border-t border-gray-800 p-4 fixed bottom-0 flex justify-between hidden">
                <button id="btnPrevImage" class="bg-gray-800 text-white font-bold py-3 px-6 rounded-lg transition-colors hover:bg-gray-700 flex-1 mr-2">&larr; Anterior</button>
                <button id="btnNextImage" class="bg-primary text-white font-bold py-3 px-6 rounded-lg transition-colors hover:bg-blue-600 flex-1 ml-2">Siguiente &rarr;</button>
            </div>
        </div>
    `
};

const render = (viewName: keyof typeof views) => {
    const appDiv = document.getElementById('app');
    if (appDiv) appDiv.innerHTML = views[viewName];
    attachEvents(viewName);
};

const attachEvents = (viewName: string) => {
    if (viewName === 'login') {
        document.getElementById('btnLogin')?.addEventListener('click', async () => {
            const email = (document.getElementById('email') as HTMLInputElement).value;
            if (!email) return alert('Ingresa un email');
            try {
                const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
                const data = await res.json();
                if (data.success) {
                    state.user = { email };
                    localStorage.setItem('userEmail', email);
                    if (data.isNew) render('onboarding');
                    else { await loadProgress(); render('dashboard'); }
                }
            } catch (e) { alert('Error al conectar'); }
        });
    }

    if (viewName === 'onboarding') {
        document.getElementById('btnSaveOnboarding')?.addEventListener('click', async () => {
            const exam_date = (document.getElementById('examDate') as HTMLInputElement).value;
            const availability_level = (document.getElementById('availability') as HTMLSelectElement).value;
            if (!exam_date) return alert('Selecciona una fecha');
            await fetch('/api/onboarding', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: state.user.email, exam_date, availability_level }) });
            await loadProgress();
            render('dashboard');
        });
    }

    if (viewName === 'dashboard') {
        const select = document.getElementById('folderSelect') as HTMLSelectElement;
        FOLDERS.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f;
            opt.textContent = f;
            select.appendChild(opt);
        });
        if (state.currentFolder) select.value = state.currentFolder;
        
        select.addEventListener('change', () => {
            state.currentFolder = select.value;
        });

        document.getElementById('btnUploadPhoto')?.addEventListener('click', () => {
            document.getElementById('photoUpload')?.click();
        });
        
        document.getElementById('btnTakeTest')?.addEventListener('click', () => {
            state.currentFolder = select.value;
            render('review');
        });

        document.getElementById('btnGallery')?.addEventListener('click', () => {
            render('gallery');
        });

        const toggleLoading = (show: boolean) => {
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) overlay.className = show ? 'absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center' : 'absolute inset-0 bg-black/80 z-50 flex-col items-center justify-center hidden';
        };

        const handleUpload = async (e: any) => {
            const files = Array.from(e.target.files) as File[];
            if (files.length === 0) return;
            const folder = select.value;
            if (!folder) return alert("Selecciona una carpeta");

            toggleLoading(true);
            try {
                for (let i=0; i<files.length; i++) {
                    const formData = new FormData();
                    formData.append('file', files[i]);
                    formData.append('email', state.user.email);
                    formData.append('folder', folder);
                    await fetch('/api/upload-frame', { method: 'POST', body: formData });
                }
                await loadProgress();
                alert(`Subidas ${files.length} imágenes a ${folder}`);
            } catch (err: any) { alert('Error: ' + err); } 
            finally { toggleLoading(false); e.target.value = ''; }
        };

        document.getElementById('photoUpload')?.addEventListener('change', handleUpload);
        document.getElementById('btnLogout')?.addEventListener('click', () => {
            localStorage.removeItem('userEmail');
            state.user = null;
            render('login');
        });
        updateProgressBar();
    }

    if (viewName === 'gallery') {
        document.getElementById('btnBackToDashFromGallery')?.addEventListener('click', () => render('dashboard'));
        const container = document.getElementById('galleryContainer');
        const emptyMsg = document.getElementById('galleryEmpty');
        
        const loadGallery = async () => {
            try {
                const res = await fetch(`/api/gallery?email=${state.user.email}`);
                const data = await res.json();
                if (data.success && data.questions.length > 0) {
                    emptyMsg?.classList.add('hidden');
                    container!.innerHTML = '';
                    data.questions.forEach((q: any) => {
                        const div = document.createElement('div');
                        div.className = 'relative bg-gray-800 rounded-lg overflow-hidden h-40';
                        div.innerHTML = `
                            <img src="${q.image_url}" class="w-full h-full object-cover">
                            <div class="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-xs truncate">${q.folder}</div>
                            <button class="absolute top-1 right-1 bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg hover:bg-red-700" onclick="deleteImage('${q.id}')">X</button>
                        `;
                        container!.appendChild(div);
                    });
                } else {
                    emptyMsg?.classList.remove('hidden');
                }
            } catch (e) { console.error(e); }
        };

        (window as any).deleteImage = async (id: string) => {
            if(confirm("¿Seguro que quieres borrar esta imagen?")) {
                await fetch(`/api/question?email=${state.user.email}&id=${id}`, { method: 'DELETE' });
                loadGallery();
            }
        };

        loadGallery();
    }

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
        document.getElementById('btnBackToDash')?.addEventListener('click', goBack);
        document.getElementById('btnEmptyBack')?.addEventListener('click', goBack);
        
        const showQuestion = (index: number) => {
            if (index < 0 || index >= allQuestions.length) return;
            img.src = allQuestions[index].image_url;
        };

        document.getElementById('btnPrevImage')?.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                showQuestion(currentIndex);
            }
        });

        document.getElementById('btnNextImage')?.addEventListener('click', () => {
            if (currentIndex < allQuestions.length - 1) {
                currentIndex++;
                showQuestion(currentIndex);
            }
        });

        const loadQuestions = async () => {
            try {
                // Fetch all questions for this folder using the gallery endpoint
                const res = await fetch(`/api/gallery?email=${state.user.email}`);
                const data = await res.json();
                if (data.success && data.questions.length > 0) {
                    allQuestions = data.questions.filter((q: any) => q.folder === state.currentFolder);
                }

                if (allQuestions.length > 0) {
                    currentIndex = 0;
                    showQuestion(currentIndex);
                    contentDiv?.classList.remove('hidden');
                    navBar?.classList.remove('hidden');
                    emptyDiv?.classList.add('hidden');
                } else {
                    contentDiv?.classList.add('hidden');
                    navBar?.classList.add('hidden');
                    emptyDiv?.classList.remove('hidden');
                }
            } catch (e) {
                console.error(e);
            }
        };
        
        loadQuestions();
    }
};

const loadProgress = async () => {
    try {
        const res = await fetch(`/api/progress-stats?email=${state.user.email}`);
        const data = await res.json();
        if (data.success && data.daily) {
            state.progress.reviewed = data.daily.questions_reviewed_count || 0;
            state.progress.target = data.daily.target_questions_count || 1;
        }
    } catch (e) { console.error("Error loading progress", e); }
};

const updateProgressBar = () => {
    const text = document.getElementById('progressText');
    const bar = document.getElementById('progressBar');
    if (text && bar) {
        text.innerText = `${state.progress.reviewed} / ${state.progress.target}`;
        const percent = Math.min((state.progress.reviewed / state.progress.target) * 100, 100);
        bar.style.width = `${percent}%`;
        if (percent >= 100) bar.classList.replace('bg-primary', 'bg-green-500');
        else if (percent < 50) bar.classList.replace('bg-primary', 'bg-orange-500');
        else { bar.classList.add('bg-primary'); bar.classList.remove('bg-orange-500', 'bg-green-500'); }
    }
};

const initApp = () => {
    const email = localStorage.getItem('userEmail');
    if (email) {
        state.user = { email };
        if(!state.currentFolder) state.currentFolder = FOLDERS[0];
        loadProgress().then(() => render('dashboard'));
    } else {
        render('login');
    }
};

window.addEventListener('DOMContentLoaded', initApp);
"""

with open("/Users/nelsoncarrillokosak/APP Carnet C/frontend/app.ts", "w") as f:
    f.write(app_content)

