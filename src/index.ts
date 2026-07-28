export interface Env {
  DB: D1Database;
  BUCKET: R2Bucket;
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
}

// ─── Constantes de administrador (hardcoded, no se almacena en DB) ───────────
const ADMIN_EMAIL = 'ncarrillok@gmail.com';
const ADMIN_PASSWORD = 'Corifede1416';

// ─── Valida contraseña: mínimo 8 caracteres alfanuméricos ──────────────────
function validatePassword(pwd: string): string | null {
  if (!pwd || pwd.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (!/^[a-zA-Z0-9]+$/.test(pwd)) return 'La contraseña solo puede contener letras y números';
  if (!/[a-zA-Z]/.test(pwd)) return 'La contraseña debe contener al menos una letra';
  if (!/[0-9]/.test(pwd)) return 'La contraseña debe contener al menos un número';
  return null; // válida
}

// ─── Hash SHA-256 con Web Crypto API ────────────────────────────────────────
async function hashPassword(pwd: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pwd));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method;

    // CORS Headers
    const headers = new Headers();
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, DELETE');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');

    // COOP y COEP para FFmpeg.wasm SharedArrayBuffer
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    headers.set('Cross-Origin-Resource-Policy', 'cross-origin');

    if (method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    try {
      // ── LOGIN: Valida email + contraseña ─────────────────────────────────────
      if (url.pathname === '/api/login' && method === 'POST') {
        const body: any = await request.json();
        const { email, password } = body;
        if (!email) return new Response(JSON.stringify({ success: false, error: 'Email requerido' }), { headers, status: 400 });

        const userAgent = request.headers.get('User-Agent') || '';

        // Admin hardcoded — validación directa, sin DB
        if (email === ADMIN_EMAIL) {
          if (password !== ADMIN_PASSWORD) {
            return new Response(JSON.stringify({ success: false, error: 'Contraseña incorrecta' }), { headers, status: 401 });
          }
          const logId = crypto.randomUUID();
          await env.DB.prepare(
            'INSERT INTO access_log (id, email, accessed_at, section, action, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(logId, email, new Date().toISOString(), null, 'login', userAgent).run();
          return new Response(JSON.stringify({ success: true, first_login: false, email, is_admin: true }), { headers, status: 200 });
        }

        // Usuario normal: buscar en DB
        const existing: any = await env.DB.prepare(
          'SELECT email, password_hash, is_first_login, is_active FROM users WHERE email = ?'
        ).bind(email).first();

        // Cuenta desactivada
        if (existing && existing.is_active === 0) {
          return new Response(
            JSON.stringify({ success: false, error: 'Cuenta desactivada. Contacta con el administrador.' }),
            { headers, status: 403 }
          );
        }

        if (!existing || !existing.password_hash) {
          // Primera vez → el usuario elige su propia clave
          const validationError = validatePassword(password || '');
          if (validationError) {
            return new Response(JSON.stringify({ success: false, error: validationError }), { headers, status: 400 });
          }

          const hash = await hashPassword(password!);

          if (!existing) {
            await env.DB.prepare(
              'INSERT INTO users (email, availability_level, password_hash, is_first_login) VALUES (?, ?, ?, ?)'
            ).bind(email, 'high', hash, 0).run();
          } else {
            await env.DB.prepare(
              'UPDATE users SET password_hash = ?, is_first_login = 0 WHERE email = ?'
            ).bind(hash, email).run();
          }

          const logId = crypto.randomUUID();
          await env.DB.prepare(
            'INSERT INTO access_log (id, email, accessed_at, section, action, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(logId, email, new Date().toISOString(), null, 'login', userAgent).run();

          return new Response(
            JSON.stringify({ success: true, first_login: true, email }),
            { headers, status: 200 }
          );
        }

        // Usuario registrado → verificar contraseña
        const inputHash = await hashPassword(password || '');
        if (inputHash !== existing.password_hash) {
          return new Response(JSON.stringify({ success: false, error: 'Contraseña incorrecta' }), { headers, status: 401 });
        }

        // Login correcto — marcar is_first_login = 0 si aplica
        if (existing.is_first_login) {
          await env.DB.prepare('UPDATE users SET is_first_login = 0 WHERE email = ?').bind(email).run();
        }

        const logId = crypto.randomUUID();
        await env.DB.prepare(
          'INSERT INTO access_log (id, email, accessed_at, section, action, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
        ).bind(logId, email, new Date().toISOString(), null, 'login', userAgent).run();

        return new Response(JSON.stringify({ success: true, first_login: false, email }), { headers, status: 200 });
      }

      // ── RESET CONTRASEÑA: el usuario elige su nueva clave (excepto admin) ──────
      if (url.pathname === '/api/reset-password' && method === 'POST') {
        const body: any = await request.json();
        const { email, new_password } = body;
        if (!email) return new Response(JSON.stringify({ success: false, error: 'Email requerido' }), { headers, status: 400 });

        if (email === ADMIN_EMAIL) {
          return new Response(
            JSON.stringify({ success: false, error: 'No se puede resetear la clave del administrador' }),
            { headers, status: 403 }
          );
        }

        const existing = await env.DB.prepare('SELECT email FROM users WHERE email = ?').bind(email).first();
        if (!existing) {
          return new Response(
            JSON.stringify({ success: false, error: 'Email no registrado en el sistema' }),
            { headers, status: 404 }
          );
        }

        const validationError = validatePassword(new_password || '');
        if (validationError) {
          return new Response(JSON.stringify({ success: false, error: validationError }), { headers, status: 400 });
        }

        const hash = await hashPassword(new_password);
        await env.DB.prepare(
          'UPDATE users SET password_hash = ?, is_first_login = 0 WHERE email = ?'
        ).bind(hash, email).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── LOG DE ACTIVIDAD: registra sección/acción ─────────────────────────────
      if (url.pathname === '/api/log-activity' && method === 'POST') {
        const body: any = await request.json();
        const { email, section, action, user_agent } = body;
        if (!email) return new Response(JSON.stringify({ success: false }), { headers, status: 400 });

        const ua = user_agent || request.headers.get('User-Agent') || '';
        const logId = crypto.randomUUID();
        await env.DB.prepare(
          'INSERT INTO access_log (id, email, accessed_at, section, action, user_agent) VALUES (?, ?, ?, ?, ?, ?)'
        ).bind(logId, email, new Date().toISOString(), section || null, action || null, ua).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── ADMIN: logs completos (requiere credenciales admin) ───────────────────
      if (url.pathname === '/api/admin-logs' && method === 'GET') {
        const reqEmail = url.searchParams.get('email');
        const reqPassword = url.searchParams.get('password');

        if (reqEmail !== ADMIN_EMAIL || reqPassword !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }

        const { results } = await env.DB.prepare(
          'SELECT id, email, accessed_at, section, action, user_agent FROM access_log ORDER BY accessed_at DESC LIMIT 2000'
        ).all();

        return new Response(JSON.stringify({ success: true, logs: results }), { headers, status: 200 });
      }

      // ── ADMIN: lista de usuarios ──────────────────────────────────────────────
      if (url.pathname === '/api/admin-users' && method === 'GET') {
        const reqEmail = url.searchParams.get('email');
        const reqPassword = url.searchParams.get('password');

        if (reqEmail !== ADMIN_EMAIL || reqPassword !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }

        const { results } = await env.DB.prepare(
          'SELECT email, availability_level, is_first_login, is_active, created_at FROM users ORDER BY created_at DESC'
        ).all();

        return new Response(JSON.stringify({ success: true, users: results }), { headers, status: 200 });
      }

      // ── ADMIN: resetear clave de un usuario ───────────────────────────────────
      if (url.pathname === '/api/admin-reset-user' && method === 'POST') {
        const body: any = await request.json();
        const { email, admin_email, admin_password } = body;

        if (admin_email !== ADMIN_EMAIL || admin_password !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }
        if (!email || email === ADMIN_EMAIL) {
          return new Response(JSON.stringify({ success: false, error: 'No se puede resetear este usuario' }), { headers, status: 400 });
        }

        await env.DB.prepare(
          'UPDATE users SET password_hash = NULL, is_first_login = 1 WHERE email = ?'
        ).bind(email).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── ADMIN: activar/desactivar usuario ─────────────────────────────────────
      if (url.pathname === '/api/admin-toggle-user' && method === 'POST') {
        const body: any = await request.json();
        const { email, admin_email, admin_password, is_active } = body;

        if (admin_email !== ADMIN_EMAIL || admin_password !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }
        if (!email || email === ADMIN_EMAIL) {
          return new Response(JSON.stringify({ success: false, error: 'No se puede modificar este usuario' }), { headers, status: 400 });
        }

        await env.DB.prepare(
          'UPDATE users SET is_active = ? WHERE email = ?'
        ).bind(is_active ? 1 : 0, email).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── ADMIN: borrar usuario ─────────────────────────────────────────────────
      if (url.pathname === '/api/admin-delete-user' && method === 'POST') {
        const body: any = await request.json();
        const { email, admin_email, admin_password } = body;

        if (admin_email !== ADMIN_EMAIL || admin_password !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }
        if (!email || email === ADMIN_EMAIL) {
          return new Response(JSON.stringify({ success: false, error: 'No se puede borrar este usuario' }), { headers, status: 400 });
        }

        await env.DB.prepare('DELETE FROM access_log WHERE email = ?').bind(email).run();
        await env.DB.prepare('DELETE FROM daily_progress WHERE user_id = ?').bind(email).run();
        await env.DB.prepare('DELETE FROM test_questions_mapping WHERE user_id = ?').bind(email).run();
        await env.DB.prepare('DELETE FROM questions WHERE user_id = ?').bind(email).run();
        await env.DB.prepare('DELETE FROM users WHERE email = ?').bind(email).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── UPLOAD: guarda imagen con metadato de email ───────────────────────────

      if (url.pathname === '/api/upload-frame' && method === 'POST') {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const email = formData.get('email') as string;
        const folder = formData.get('folder') as string || 'Sin clasificar';

        if (!file || !email) {
          return new Response('File and email required', { headers, status: 400 });
        }

        const fileName = `${Date.now()}-${file.name}`;
        const arrayBuffer = await file.arrayBuffer();
        await env.BUCKET.put(fileName, arrayBuffer, {
          httpMetadata: { contentType: file.type }
        });

        let extracted = { question_text: '', options_json: '[]', correct_index: -1, explanation: '' };

        if (env.GEMINI_API_KEY) {
          try {
            const base64Data = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
            const geminiReq = {
              contents: [{
                parts: [
                  { text: "Extract the following from this Spanish driving test screenshot: 1) The question text. 2) The options. 3) Which option is marked as correct (look for green checkmarks or similar indicators). 4) A brief explanation of why this is correct according to Spanish driving rules. Output ONLY a valid JSON object with keys: 'question_text' (string), 'options' (array of strings without A/B/C prefixes), 'correct_index' (integer, 0-indexed), 'explanation' (string). Do not wrap in ```json or any other text." },
                  { inline_data: { mime_type: file.type, data: base64Data } }
                ]
              }]
            };
            const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(geminiReq)
            });
            const geminiData: any = await geminiRes.json();
            const textResponse = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanJson);
            extracted = {
              question_text: parsed.question_text || '',
              options_json: JSON.stringify(parsed.options || []),
              correct_index: parsed.correct_index ?? -1,
              explanation: parsed.explanation || ''
            };
          } catch (e) {
            console.error('Gemini API Error:', e);
          }
        }

        const uniqueHash = 'hash-' + fileName;
        const imageUrl = `/assets/${fileName}`;

        const id = crypto.randomUUID();
        await env.DB.prepare(
          'INSERT INTO questions (id, user_id, unique_hash, folder, image_url, question_text, options_json, correct_index, explanation, status_global) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(id, 'shared', uniqueHash, folder, imageUrl, extracted.question_text, extracted.options_json, extracted.correct_index, extracted.explanation, 'new').run();

        return new Response(JSON.stringify({ success: true, id, imageUrl, extracted }), { headers, status: 201 });
      }

      // ── GALERÍA: todas las preguntas (contenido compartido) ───────────────────
      if (url.pathname === '/api/gallery' && method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT id, folder, image_url, question_text, status_global, created_at FROM questions ORDER BY created_at DESC'
        ).all();

        return new Response(JSON.stringify({ success: true, questions: results }), { headers, status: 200 });
      }

      // ── R2 ORPHANS: archivos en R2 sin registro en DB (solo admin) ────────────
      if (url.pathname === '/api/r2-orphans' && method === 'GET') {
        const reqEmail = url.searchParams.get('email');
        const reqPassword = url.searchParams.get('password');
        if (reqEmail !== ADMIN_EMAIL || reqPassword !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }

        // Obtener todas las image_url de la DB
        const { results: dbQuestions } = await env.DB.prepare(
          'SELECT image_url FROM questions'
        ).all();
        const dbUrls = new Set(dbQuestions.map((q: any) => q.image_url as string));

        // Listar todos los objetos del R2
        const orphans: { key: string; url: string; size: number; uploaded: string }[] = [];
        let cursor: string | undefined = undefined;
        do {
          const listed = await env.BUCKET.list({ cursor, limit: 1000 });
          for (const obj of listed.objects) {
            const url = `/assets/${obj.key}`;
            if (!dbUrls.has(url)) {
              orphans.push({
                key: obj.key,
                url,
                size: obj.size,
                uploaded: obj.uploaded.toISOString()
              });
            }
          }
          cursor = listed.truncated ? listed.cursor : undefined;
        } while (cursor);

        // Ordenar por fecha de subida
        orphans.sort((a, b) => a.uploaded.localeCompare(b.uploaded));

        return new Response(JSON.stringify({ success: true, orphans, total: orphans.length }), { headers, status: 200 });
      }

      // ── RECOVER ORPHAN: registra una imagen huérfana en la DB ─────────────────
      if (url.pathname === '/api/recover-orphan' && method === 'POST') {
        const body: any = await request.json();
        const { admin_email, admin_password, key, folder } = body;

        if (admin_email !== ADMIN_EMAIL || admin_password !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }
        if (!key || !folder) {
          return new Response(JSON.stringify({ success: false, error: 'key y folder son requeridos' }), { headers, status: 400 });
        }

        const imageUrl = `/assets/${key}`;
        const uniqueHash = 'hash-' + key;
        const id = crypto.randomUUID();

        // Verificar que no existe ya
        const existing = await env.DB.prepare('SELECT id FROM questions WHERE image_url = ?').bind(imageUrl).first();
        if (existing) {
          return new Response(JSON.stringify({ success: false, error: 'Esta imagen ya está registrada en la DB' }), { headers, status: 409 });
        }

        await env.DB.prepare(
          'INSERT INTO questions (id, user_id, unique_hash, folder, image_url, question_text, options_json, correct_index, explanation, status_global) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(id, 'shared', uniqueHash, folder, imageUrl, '', '[]', -1, '', 'new').run();

        return new Response(JSON.stringify({ success: true, id, imageUrl, folder }), { headers, status: 201 });
      }

      // ── RECOVER ALL ORPHANS: registra TODAS las imágenes huérfanas en una carpeta ─
      if (url.pathname === '/api/recover-all-orphans' && method === 'POST') {
        const body: any = await request.json();
        const { admin_email, admin_password, assignments } = body;
        // assignments: Array<{ key: string, folder: string }>

        if (admin_email !== ADMIN_EMAIL || admin_password !== ADMIN_PASSWORD) {
          return new Response(JSON.stringify({ success: false, error: 'No autorizado' }), { headers, status: 401 });
        }
        if (!assignments || !Array.isArray(assignments) || assignments.length === 0) {
          return new Response(JSON.stringify({ success: false, error: 'assignments es requerido' }), { headers, status: 400 });
        }

        let recovered = 0;
        let skipped = 0;
        for (const { key, folder } of assignments) {
          if (!key || !folder) { skipped++; continue; }
          const imageUrl = `/assets/${key}`;
          const uniqueHash = 'hash-' + key;
          const id = crypto.randomUUID();
          try {
            await env.DB.prepare(
              'INSERT INTO questions (id, user_id, unique_hash, folder, image_url, question_text, options_json, correct_index, explanation, status_global) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            ).bind(id, 'shared', uniqueHash, folder, imageUrl, '', '[]', -1, '', 'new').run();
            recovered++;
          } catch (e) {
            skipped++; // Probablemente ya existe (UNIQUE constraint)
          }
        }

        return new Response(JSON.stringify({ success: true, recovered, skipped }), { headers, status: 200 });
      }

      // ── BORRAR PREGUNTA ───────────────────────────────────────────────────────
      if (url.pathname === '/api/question' && method === 'DELETE') {
        const question_id = url.searchParams.get('id');
        if (!question_id) return new Response('ID required', { headers, status: 400 });

        await env.DB.prepare('DELETE FROM questions WHERE id = ?').bind(question_id).run();
        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── TACOGRAFO VIDEOS ──────────────────────────────────────────────────────
      if (url.pathname === '/api/tacografo/videos' && method === 'GET') {
        const listed = await env.BUCKET.list({ prefix: 'tacografo/' });
        const videos = listed.objects.map(obj => ({
          key: obj.key,
          name: obj.key.replace('tacografo/', ''),
          url: `/assets/${obj.key}`,
          size: obj.size,
          uploaded: obj.uploaded.toISOString()
        }));
        videos.sort((a, b) => a.name.localeCompare(b.name));
        return new Response(JSON.stringify({ success: true, videos }), { headers, status: 200 });
      }

      if (url.pathname === '/api/tacografo/upload' && method === 'POST') {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const email = formData.get('email') as string;

        if (email !== ADMIN_EMAIL) {
          return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { headers, status: 403 });
        }

        if (!file) {
          return new Response(JSON.stringify({ success: false, error: 'No file provided' }), { headers, status: 400 });
        }

        const fileName = `tacografo/${Date.now()}-${file.name}`;
        const arrayBuffer = await file.arrayBuffer();
        await env.BUCKET.put(fileName, arrayBuffer, {
          httpMetadata: { contentType: file.type }
        });

        return new Response(JSON.stringify({ success: true, url: `/assets/${fileName}` }), { headers, status: 201 });
      }

      if (url.pathname.startsWith('/api/tacografo/videos/') && method === 'DELETE') {
        const email = url.searchParams.get('email');
        if (email !== ADMIN_EMAIL) {
          return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { headers, status: 403 });
        }
        
        const key = decodeURIComponent(url.pathname.replace('/api/tacografo/videos/', ''));
        if (!key.startsWith('tacografo/')) {
           return new Response(JSON.stringify({ success: false, error: 'Invalid key' }), { headers, status: 400 });
        }
        await env.BUCKET.delete(key);
        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── PROGRESO GLOBAL (compartido) ──────────────────────────────────────────
      if (url.pathname === '/api/progress-stats' && method === 'GET') {
        const today = new Date().toISOString().split('T')[0];
        let daily = await env.DB.prepare(
          "SELECT * FROM daily_progress WHERE user_id = 'shared' AND date = ?"
        ).bind(today).first();

        if (!daily) {
          const dailyId = crypto.randomUUID();
          await env.DB.prepare(
            "INSERT INTO daily_progress (id, user_id, date, questions_reviewed_count, target_questions_count) VALUES (?, 'shared', ?, ?, ?)"
          ).bind(dailyId, today, 0, 50).run();
          daily = { id: dailyId, user_id: 'shared', date: today, questions_reviewed_count: 0, target_questions_count: 50 };
        }

        return new Response(JSON.stringify({ success: true, daily }), { headers, status: 200 });
      }

      // ── RESPONDER PREGUNTA: actualiza progreso global ─────────────────────────
      if (url.pathname === '/api/answer' && method === 'POST') {
        const body: any = await request.json();
        const { question_id, is_correct } = body;

        const newStatus = is_correct ? 'mastered' : 'review';
        await env.DB.prepare('UPDATE questions SET status_global = ? WHERE id = ?').bind(newStatus, question_id).run();

        const today = new Date().toISOString().split('T')[0];
        await env.DB.prepare(
          "UPDATE daily_progress SET questions_reviewed_count = questions_reviewed_count + 1 WHERE user_id = 'shared' AND date = ?"
        ).bind(today).run();

        return new Response(JSON.stringify({ success: true }), { headers, status: 200 });
      }

      // ── ASSETS desde R2 ───────────────────────────────────────────────────────
      if (url.pathname.startsWith('/assets/') && method === 'GET') {
        const key = decodeURIComponent(url.pathname.replace('/assets/', ''));
        const object = await env.BUCKET.get(key);

        if (!object) return new Response('Not found', { status: 404 });

        headers.set('etag', object.httpEtag);
        object.writeHttpMetadata(headers);
        return new Response(object.body, { headers });
      }

      // Si no coincide con ninguna API, servir el frontend mediante ASSETS
      const assetResponse = await env.ASSETS.fetch(request);
      const newResponse = new Response(assetResponse.body, assetResponse);
      newResponse.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      newResponse.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
      return newResponse;

    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), { headers, status: 500 });
    }
  }
};
