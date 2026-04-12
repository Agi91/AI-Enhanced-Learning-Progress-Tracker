from . import db
from datetime import datetime
import json

class Gamification(db.Model):
    __tablename__ = 'gamification'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    xp_points = db.Column(db.Integer, default=0)
    current_streak = db.Column(db.Integer, default=0)
    highest_streak = db.Column(db.Integer, default=0)
    last_login_date = db.Column(db.Date, nullable=True)
    badges_data = db.Column(db.Text, default='[]') # JSON array of badge names
    
    @property
    def badges(self):
        return json.loads(self.badges_data)
        
    @badges.setter
    def badges(self, value):
        self.badges_data = json.dumps(value)
        
    def add_badge(self, badge_name):
        curr = self.badges
        if badge_name not in curr:
            curr.append(badge_name)
            self.badges = curr
            
    def to_dict(self):
        return {
            'xp_points': self.xp_points,
            'current_streak': self.current_streak,
            'highest_streak': self.highest_streak,
            'badges': self.badges
        }
