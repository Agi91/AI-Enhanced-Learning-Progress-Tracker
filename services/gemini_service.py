from utils.ai_engine import (
    generate_admin_quiz,
    generate_topic_summary,
    generate_practice_questions,
    generate_topic_mcq
)

# Wrapper service just in case we need extra business logic
# like logging AI calls to AILog table.
from models.admin import AILog
from models import db

class GeminiService:
    @staticmethod
    def create_admin_quiz(text_content, user_id=None):
        quiz = generate_admin_quiz(text_content)
        GeminiService._log_action("generate_admin_quiz", user_id)
        return quiz
        
    @staticmethod
    def create_topic_summary(text_content, user_id=None):
        summary = generate_topic_summary(text_content)
        GeminiService._log_action("generate_topic_summary", user_id)
        return summary
        
    @staticmethod
    def create_practice_questions(text_content, user_id=None):
        questions = generate_practice_questions(text_content)
        GeminiService._log_action("generate_practice_questions", user_id)
        return questions
        
    @staticmethod
    def create_topic_mcq(text_content, user_id=None):
        questions = generate_topic_mcq(text_content)
        GeminiService._log_action("generate_topic_mcq", user_id)
        return questions
        
    @staticmethod
    def _log_action(action, user_id):
        try:
            log = AILog(action=action, user_id=user_id)
            db.session.add(log)
            db.session.commit()
        except:
            db.session.rollback()
