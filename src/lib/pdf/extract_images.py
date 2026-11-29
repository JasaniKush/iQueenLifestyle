import sys
import json
import os
import pypdf

def extract_pdf_images(pdf_path, output_dir, max_pages=None):
    os.makedirs(output_dir, exist_ok=True)
    reader = pypdf.PdfReader(pdf_path)
    total_pages = len(reader.pages)
    pages_to_process = min(total_pages, max_pages) if max_pages and max_pages > 0 else total_pages

    extracted_items = []
    
    for page_idx in range(pages_to_process):
        page = reader.pages[page_idx]
        page_num = page_idx + 1
        page_text = page.extract_text() or ""
        
        page_images = []
        try:
            for img_idx, img in enumerate(page.images):
                # Filter out tiny icons/decorations under 3KB
                if len(img.data) < 3000:
                    continue
                    
                ext = img.name.split('.')[-1] if '.' in img.name else 'jpg'
                if ext.lower() not in ['jpg', 'jpeg', 'png', 'webp']:
                    ext = 'jpg'
                    
                filename = f"p{page_num}_img{img_idx + 1}_{img.name.replace('/', '_')}"
                if not filename.endswith(f".{ext}"):
                    filename = f"{filename}.{ext}"
                    
                disk_path = os.path.join(output_dir, filename)
                with open(disk_path, 'wb') as f:
                    f.write(img.data)
                    
                page_images.append({
                    "filename": filename,
                    "disk_path": disk_path,
                    "size": len(img.data)
                })
        except Exception as e:
            # Continue on image extraction error for corrupted embedded stream
            pass
            
        extracted_items.append({
            "page_number": page_num,
            "text": page_text.strip(),
            "images": page_images
        })
        
    result = {
        "total_pages": total_pages,
        "processed_pages": pages_to_process,
        "pages": extracted_items
    }
    print(json.dumps(result))

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing arguments. Usage: python extract_images.py <pdf_path> <output_dir> [max_pages]"}))
        sys.exit(1)
        
    pdf_path = sys.argv[1]
    output_dir = sys.argv[2]
    max_pages = int(sys.argv[3]) if len(sys.argv) > 3 and int(sys.argv[3]) > 0 else None
    
    try:
        extract_pdf_images(pdf_path, output_dir, max_pages)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
