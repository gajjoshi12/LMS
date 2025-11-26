from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Course, Module, Lesson, Enrollment, LessonProgress,
    Quiz, Question, QuizAttempt, Answer, Certificate,
    Discussion, Notification
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    password = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 
                  'role', 'phone', 'avatar', 'bio', 'date_of_birth', 'password']
        read_only_fields = ['id']
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=4)  # relaxed length
    password2 = serializers.CharField(write_only=True, min_length=4)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.role = 'student'  # default role
        user.save()
        return user


class LessonSerializer(serializers.ModelSerializer):
    """Serializer for Lesson model"""
    has_quiz = serializers.SerializerMethodField()
    
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content_type', 'video_url', 'video_file',
                  'text_content', 'duration_minutes', 'order', 'is_preview', 'has_quiz']
    
    def get_has_quiz(self, obj):
        return hasattr(obj, 'quiz')


class ModuleSerializer(serializers.ModelSerializer):
    """Serializer for Module model"""
    lessons = LessonSerializer(many=True, read_only=True)
    lessons_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Module
        fields = ['id', 'title', 'description', 'order', 'lessons', 'lessons_count']
    
    def get_lessons_count(self, obj):
        return obj.lessons.count()


class CourseListSerializer(serializers.ModelSerializer):
    """Serializer for Course list view"""
    instructor_name = serializers.CharField(source='instructor.get_full_name', read_only=True)
    
    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor_name', 'category',
                  'difficulty', 'thumbnail', 'duration_hours', 'total_enrollments',
                  'total_lessons', 'created_at']


class CourseDetailSerializer(serializers.ModelSerializer):
    """Serializer for Course detail view"""
    instructor = UserSerializer(read_only=True)
    modules = ModuleSerializer(many=True, read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor', 'category',
                  'difficulty', 'thumbnail', 'duration_hours', 'is_published',
                  'modules', 'total_enrollments', 'total_lessons', 'is_enrolled',
                  'created_at', 'updated_at']
    
    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Enrollment.objects.filter(student=request.user, course=obj).exists()
        return False


class LessonProgressSerializer(serializers.ModelSerializer):
    """Serializer for LessonProgress model"""
    lesson = LessonSerializer(read_only=True)
    
    class Meta:
        model = LessonProgress
        fields = ['id', 'lesson', 'is_completed', 'completed_at', 'time_spent_minutes']


class EnrollmentSerializer(serializers.ModelSerializer):
    """Serializer for Enrollment model"""
    course = CourseListSerializer(read_only=True)
    progress = serializers.SerializerMethodField()
    
    class Meta:
        model = Enrollment
        fields = ['id', 'course', 'enrolled_at', 'completed_at', 
                  'is_active', 'progress']
    
    def get_progress(self, obj):
        return obj.progress_percentage


class QuestionSerializer(serializers.ModelSerializer):
    """Serializer for Question model"""
    
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'question_type', 'points', 'order',
                  'option_a', 'option_b', 'option_c', 'option_d']
        # Don't expose correct_answer in list view


class QuestionDetailSerializer(serializers.ModelSerializer):
    """Serializer for Question with correct answer (for grading)"""
    
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'question_type', 'points', 'order',
                  'option_a', 'option_b', 'option_c', 'option_d', 
                  'correct_answer', 'explanation']


class QuizSerializer(serializers.ModelSerializer):
    """Serializer for Quiz model"""
    questions = QuestionSerializer(many=True, read_only=True)
    total_points = serializers.SerializerMethodField()
    
    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'passing_score', 
                  'time_limit_minutes', 'max_attempts', 'questions', 'total_points']
    
    def get_total_points(self, obj):
        return sum(q.points for q in obj.questions.all())


class AnswerSerializer(serializers.ModelSerializer):
    """Serializer for Answer model"""
    question = QuestionSerializer(read_only=True)
    
    class Meta:
        model = Answer
        fields = ['id', 'question', 'answer_text', 'is_correct', 'points_earned']


class QuizAttemptSerializer(serializers.ModelSerializer):
    """Serializer for QuizAttempt model"""
    quiz = QuizSerializer(read_only=True)
    answers = AnswerSerializer(many=True, read_only=True)
    
    class Meta:
        model = QuizAttempt
        fields = ['id', 'quiz', 'started_at', 'completed_at', 'score', 
                  'is_passed', 'answers']


class CertificateSerializer(serializers.ModelSerializer):
    """Serializer for Certificate model"""
    course_title = serializers.CharField(source='enrollment.course.title', read_only=True)
    student_name = serializers.CharField(source='enrollment.student.get_full_name', read_only=True)
    
    class Meta:
        model = Certificate
        fields = ['id', 'certificate_id', 'course_title', 'student_name',
                  'issued_at', 'certificate_file']


class DiscussionSerializer(serializers.ModelSerializer):
    """Serializer for Discussion model"""
    user = UserSerializer(read_only=True)
    replies_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Discussion
        fields = ['id', 'course', 'user', 'title', 'content', 'parent',
                  'replies_count', 'created_at', 'updated_at']
    
    def get_replies_count(self, obj):
        return obj.replies.count()


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for Notification model"""
    
    class Meta:
        model = Notification
        fields = ['id', 'notification_type', 'title', 'message', 
                  'is_read', 'created_at']
