from . import db
from datetime import datetime
import json

class AdminQuiz(db.Model):
    __tablename__ = 'admin_quizzes'
    
    id = db.Column(db.Integer, primary_key=True)
    material_id = db.Column(db.Integer, db.ForeignKey('materials.id'), nullable=False)
    questions_data = db.Column(db.Text, nullable=False) # JSON stored as string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    attempts = db.relationship('QuizAttempt', backref='quiz', lazy=True, cascade='all, delete-orphan')
    
    @property
    def questions(self):
        return json.loads(self.questions_data)
        
    @questions.setter
    def questions(self, value):
        self.questions_data = json.dumps(value)
        
    def to_dict(self, include_answers=False):
        qs = self.questions
        if not include_answers:
            # Strip answers out for student attempting it
            for q in qs:
                q.pop('correct_answer', None)
                
        return {
            'id': self.id,
            'material_id': self.material_id,
            'questions': qs,
            'created_at': self.created_at.isoformat()
        }

class QuizAttempt(db.Model):
    __tablename__ = 'quiz_attempts'
    
    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, db.ForeignKey('admin_quizzes.id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total_questions = db.Column(db.Integer, nullable=False)
    answers_data = db.Column(db.Text, nullable=False) # JSON
    attempted_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    @property
    def answers(self):
        return json.loads(self.answers_data)
        
    @answers.setter
    def answers(self, value):
        self.answers_data = json.dumps(value)
        
    def to_dict(self):
        return {
            'id': self.id,
            'quiz_id': self.quiz_id,
            'student_id': self.student_id,
            'score': self.score,
            'total_questions': self.total_questions,
            'percentage': (self.score / self.total_questions * 100) if self.total_questions > 0 else 0,
            'attempted_at': self.attempted_at.isoformat()
        }
