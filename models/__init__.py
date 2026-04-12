from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# Import all models here so they are registered with SQLAlchemy
from .user import User
from .subject import Subject
from .topic import Topic
from .resource import Resource
from .material import Material
from .quiz import AdminQuiz, QuizAttempt
from .gamification import Gamification
from .admin import AILog, Announcement, PlatformSetting
