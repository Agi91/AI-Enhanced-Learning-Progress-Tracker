from models import db
from models.gamification import Gamification
from datetime import datetime, date, timedelta

class GamificationService:
    XP_REWARDS = {
        'quiz_correct_answer': 10,
        'topic_completed': 50
    }
    
    BADGE_THRESHOLDS = {
        'First Quiz': lambda user_id: GamificationService._has_quiz_attempt(user_id),
        'Quiz Master': lambda user_id: GamificationService._has_multiple_quizzes(user_id, count=10),
        'Perfect Score': lambda user_id: GamificationService._has_perfect_score(user_id),
        'Week Streak': lambda user_id: GamificationService._has_streak(user_id, days=7),
        'XP Hunter': lambda user_id: GamificationService._has_xp(user_id, xp=1000),
        'Bookworm': lambda user_id: GamificationService._has_completed_topics(user_id, count=10)
    }

    @staticmethod
    def get_or_create_gamification(user_id):
        g = Gamification.query.filter_by(user_id=user_id).first()
        if not g:
            g = Gamification(user_id=user_id)
            db.session.add(g)
            db.session.commit()
        return g

    @staticmethod
    def add_xp(user_id, action_type, count=1):
        g = GamificationService.get_or_create_gamification(user_id)
        points = GamificationService.XP_REWARDS.get(action_type, 0) * count
        g.xp_points += points
        db.session.commit()
        
        GamificationService.check_and_award_badges(user_id)
        return g

    @staticmethod
    def update_streak(user_id):
        g = GamificationService.get_or_create_gamification(user_id)
        today = date.today()
        
        if g.last_login_date == today:
            return g # Already updated today
            
        if g.last_login_date == today - timedelta(days=1):
            g.current_streak += 1
            if g.current_streak > g.highest_streak:
                g.highest_streak = g.current_streak
        else:
            # Streak broken
            g.current_streak = 1
            
        g.last_login_date = today
        db.session.commit()
        
        GamificationService.check_and_award_badges(user_id)
        return g

    @staticmethod
    def check_and_award_badges(user_id):
        g = GamificationService.get_or_create_gamification(user_id)
        current_badges = set(g.badges)
        
        for badge_name, condition_fn in GamificationService.BADGE_THRESHOLDS.items():
            if badge_name not in current_badges and condition_fn(user_id):
                g.add_badge(badge_name)
                
        db.session.commit()

    # --- Private Badge Evaluators ---
    @staticmethod
    def _has_quiz_attempt(user_id):
        from models.quiz import QuizAttempt
        return QuizAttempt.query.filter_by(student_id=user_id).first() is not None
        
    @staticmethod
    def _has_multiple_quizzes(user_id, count=10):
        from models.quiz import QuizAttempt
        return QuizAttempt.query.filter_by(student_id=user_id).count() >= count
        
    @staticmethod
    def _has_perfect_score(user_id):
        from models.quiz import QuizAttempt
        # A perfect score is where score == total_questions
        attempt = QuizAttempt.query.filter(QuizAttempt.student_id == user_id, QuizAttempt.score == QuizAttempt.total_questions, QuizAttempt.total_questions > 0).first()
        return attempt is not None
        
    @staticmethod
    def _has_streak(user_id, days=7):
        g = Gamification.query.filter_by(user_id=user_id).first()
        return g and g.highest_streak >= days
        
    @staticmethod
    def _has_xp(user_id, xp=1000):
        g = Gamification.query.filter_by(user_id=user_id).first()
        return g and g.xp_points >= xp
        
    @staticmethod
    def _has_completed_topics(user_id, count=10):
        from models.topic import Topic
        from models.subject import Subject
        # count completed topics belonging to this user
        return Topic.query.join(Subject).filter(Subject.user_id == user_id, Topic.is_completed == True).count() >= count
