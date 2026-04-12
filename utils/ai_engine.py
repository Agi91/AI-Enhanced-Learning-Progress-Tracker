import google.generativeai as genai
import os
import json
from .helpers import clean_json_string

def get_gemini_model():
    api_key = os.getenv("GEMINI_API_KEY")
    model_name = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set.")
    genai.configure(api_key=api_key)
    # Using generation config to enforce JSON structure as requested
    generation_config = {"response_mime_type": "application/json"}
    return genai.GenerativeModel(model_name, generation_config=generation_config)

def generate_admin_quiz(text_content):
    """
    Generates exactly 10 questions: 6 MCQ (4 options labeled A B C D), 2 True/False, 2 Short Answer.
    Returns strict JSON.
    """
    prompt = f"""
    Based on the following materials, generate exactly 10 quiz questions:
    - 6 Multiple Choice Questions (MCQ) each with 4 options (A, B, C, D)
    - 2 True/False questions
    - 2 Short Answer questions

    Return ONLY a valid JSON array of objects. Strict JSON format. No markdown, no backticks.
    
    Format:
    [
      {{
        "type": "mcq",
        "question": "Question text",
        "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
        "correct_answer": "A. Option 1"
      }},
      {{
        "type": "true_false",
        "question": "Statement text",
        "options": ["True", "False"],
        "correct_answer": "True"
      }},
      {{
        "type": "short_answer",
        "question": "Question text",
        "options": [],
        "correct_answer": "Model short answer text"
      }}
    ]
    
    Materials (limited to 5000 chars):
    {text_content[:5000]}
    """
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        cleaned_json = clean_json_string(response.text)
        return json.loads(cleaned_json)
    except Exception as e:
        print(f"Error generating admin quiz: {e}")
        return []

def generate_topic_summary(text_content):
    """
    Generates bullet point revision notes (max 20 words per point).
    """
    prompt = f"""
    Summarize the following topic content into key revision bullet points.
    Each bullet point must be maximum 20 words.
    
    Return ONLY a valid JSON object in this format:
    {{
      "summary": ["Point 1", "Point 2", "Point 3"]
    }}
    
    Materials (limited to 5000 chars):
    {text_content[:5000]}
    """
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        cleaned_json = clean_json_string(response.text)
        return json.loads(cleaned_json)
    except Exception as e:
        print(f"Error generating topic summary: {e}")
        return {"summary": []}

def generate_practice_questions(text_content):
    """
    Generates 5 open-ended practice questions.
    """
    prompt = f"""
    Generate 5 open-ended practice questions based on the following text.
    
    Return ONLY a valid JSON array of objects in this format:
    [
      {{
        "question": "The question text",
        "hint": "A short hint for the student"
      }}
    ]
    
    Materials (limited to 5000 chars):
    {text_content[:5000]}
    """
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        cleaned_json = clean_json_string(response.text)
        return json.loads(cleaned_json)
    except Exception as e:
        print(f"Error generating practice questions: {e}")
        return []

def generate_topic_mcq(text_content):
    """
    Generates 5 MCQ quiz questions for the student's own topic content.
    """
    prompt = f"""
    Generate exactly 5 Multiple Choice Questions (MCQ) based on the following materials.
    Each with 4 options (A, B, C, D).
    
    Return ONLY a valid JSON array of objects in this format:
    [
      {{
        "type": "mcq",
        "question": "Question text",
        "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
        "correct_answer": "A. ..."
      }}
    ]

    Materials (limited to 5000 chars):
    {text_content[:5000]}
    """
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        cleaned_json = clean_json_string(response.text)
        return json.loads(cleaned_json)
    except Exception as e:
        print(f"Error generating topic MCQ: {e}")
        return []
