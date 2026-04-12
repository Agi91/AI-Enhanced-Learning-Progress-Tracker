import pymupdf # PyMuPDF
from pptx import Presentation
from docx import Document
from bs4 import BeautifulSoup
import requests
import os

def extract_text_from_pdf(file_path):
    text = ""
    try:
        doc = pymupdf.open(file_path)
        for page in doc:
            text += page.get_text()
    except Exception as e:
        print(f"Error reading PDF {file_path}: {e}")
    return text

def extract_text_from_pptx(file_path):
    text = ""
    try:
        prs = Presentation(file_path)
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
    except Exception as e:
        print(f"Error reading PPTX {file_path}: {e}")
    return text

def extract_text_from_docx(file_path):
    text = ""
    try:
        doc = Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    except Exception as e:
        print(f"Error reading DOCX {file_path}: {e}")
    return text

def extract_text_from_url(url):
    text = ""
    try:
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            soup = BeautifulSoup(response.content, 'html.parser')
            # Extract paragraphs
            paragraphs = soup.find_all('p')
            text = " ".join([p.get_text() for p in paragraphs])
    except Exception as e:
        print(f"Error scraping URL {url}: {e}")
    return text

def extract_text(file_path, file_extension=None):
    if not os.path.exists(file_path) and not file_path.startswith('http'):
        return ""
        
    ext = file_extension or file_path.split('.')[-1].lower()
    
    if ext == 'pdf':
        return extract_text_from_pdf(file_path)
    elif ext in ['ppt', 'pptx']:
        return extract_text_from_pptx(file_path)
    elif ext in ['doc', 'docx']:
        return extract_text_from_docx(file_path)
    elif file_path.startswith('http'):
        return extract_text_from_url(file_path)
    
    return ""
