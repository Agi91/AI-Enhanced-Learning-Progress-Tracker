from utils.file_extractor import extract_text

class PDFService:
    @staticmethod
    def process_file(file_path, file_extension=None):
        """
        Parses text from PDF, DOCX, PPTX.
        Returns the extracted text.
        """
        return extract_text(file_path, file_extension)
