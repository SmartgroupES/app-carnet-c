import fitz  # PyMuPDF
import requests
import io
import os

PDF_PATH = "/Users/nelsoncarrillokosak/Downloads/Examen/Preguntas tentativas Examen.pdf"
API_URL = "https://carnet-c-pwa.smart-group.workers.dev/api/upload-frame"
EMAIL = "ncarrillok@gmail.com"
FOLDER = "Examen Carnet C (Nelson)"

def main():
    if not os.path.exists(PDF_PATH):
        print(f"No se pudo encontrar el archivo: {PDF_PATH}")
        return

    print(f"Abriendo PDF: {PDF_PATH}")
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"El documento tiene {total_pages} páginas.")

    for i in range(total_pages):
        page = doc.load_page(i)
        
        # Render a 150 DPI (suficiente para la API de Gemini)
        pix = page.get_pixmap(dpi=150)
        img_bytes = pix.tobytes("png")

        print(f"Subiendo página {i + 1}/{total_pages}...")

        files = {
            'file': (f"page_{i+1}.png", img_bytes, "image/png")
        }
        data = {
            'email': EMAIL,
            'folder': FOLDER
        }

        try:
            res = requests.post(API_URL, files=files, data=data, timeout=60)
            if res.status_code == 201:
                print(f" ✅ Página {i + 1} subida correctamente.")
            else:
                print(f" ❌ Error en la página {i + 1}: {res.status_code} - {res.text}")
        except Exception as e:
            print(f" ❌ Excepción subiendo la página {i + 1}: {e}")

    print("\n¡Proceso de subida completado!")

if __name__ == "__main__":
    main()
