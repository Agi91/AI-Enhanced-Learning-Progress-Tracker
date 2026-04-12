from . import db
from datetime import datetime

class AILog(db.Model):
    __tablename__ = 'ai_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    action = db.Column(db.String(100), nullable=False) # e.g. 'generate_quiz', 'summarize'
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) # None if admin action? Or admin id
    tokens_used = db.Column(db.Integer, default=0) # Informational if available
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
class Announcement(db.Model):
    __tablename__ = 'announcements'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'created_at': self.created_at.isoformat()
        }

class PlatformSetting(db.Model):
    __tablename__ = 'platform_settings'
    
    key = db.Column(db.String(50), primary_key=True)
    value = db.Column(db.String(200), nullable=False)
    
    def to_dict(self):
        return {
            'key': self.key,
            'value': self.value
        }
