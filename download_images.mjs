import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';

const API_URL = 'https://carnet-c-pwa.smart-group.workers.dev/api/gallery';
const BASE_URL = 'https://carnet-c-pwa.smart-group.workers.dev';
const OUTPUT_DIR = path.join(process.cwd(), 'descargas_fotos');

async function main() {
    console.log('Obteniendo lista de imágenes...');
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Error al obtener la galería: ' + res.statusText);
    
    const data = await res.json();
    if (!data.success || !data.questions) {
        throw new Error('Respuesta inválida de la API');
    }

    const questions = data.questions;
    console.log(`Encontradas ${questions.length} imágenes. Creando directorio local...`);

    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // Agrupar por carpeta y contar
    const counters = {};

    let downloaded = 0;
    for (const q of questions) {
        const folder = q.folder || 'Sin clasificar';
        // Inicializar contador para esta carpeta
        if (!counters[folder]) counters[folder] = 1;
        
        const count = counters[folder];
        counters[folder]++;

        // Limpiar el nombre de la carpeta para usarlo como nombre de archivo
        const safeFolder = folder.replace(/[^a-zA-Z0-9.\- ]/g, '').trim();
        
        // Obtener extensión del archivo original (por defecto .png si no se detecta)
        const extMatch = q.image_url.match(/\.([a-zA-Z0-9]+)$/);
        const ext = extMatch ? extMatch[1] : 'png';

        const fileName = `${safeFolder} - ${String(count).padStart(3, '0')}.${ext}`;
        const filePath = path.join(OUTPUT_DIR, fileName);

        const imgUrl = `${BASE_URL}${q.image_url}`;
        
        try {
            console.log(`Descargando (${downloaded + 1}/${questions.length}): ${fileName}...`);
            const imgRes = await fetch(imgUrl);
            if (!imgRes.ok) throw new Error(`Status: ${imgRes.status}`);
            
            const arrayBuffer = await imgRes.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            fs.writeFileSync(filePath, buffer);
            
            downloaded++;
        } catch (err) {
            console.error(`❌ Error descargando ${fileName}:`, err.message);
        }
    }

    console.log(`\n✅ Proceso completado. Se han descargado ${downloaded} imágenes en la carpeta 'descargas_fotos'.`);
}

main().catch(console.error);
