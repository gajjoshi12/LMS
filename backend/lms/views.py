from rest_framework import viewsets, status, generics, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q, Count, Avg
import uuid

from .models import (
    Course, Module, Lesson, Enrollment, LessonProgress,
    Quiz, Question, QuizAttempt, Answer, Certificate,
    Discussion, Notification
)
from .serializers import (
    UserSerializer, RegisterSerializer, CourseListSerializer,
    CourseDetailSerializer, ModuleSerializer, LessonSerializer,
    EnrollmentSerializer, LessonProgressSerializer, QuizSerializer,
    QuestionSerializer, QuestionDetailSerializer, QuizAttemptSerializer,
    AnswerSerializer, CertificateSerializer, DiscussionSerializer,
    NotificationSerializer
)
from .permissions import IsAdminOrInstructor, IsInstructorOrReadOnly, IsOwnerOrReadOnly, IsEnrolled

User = get_user_model()


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """User registration endpoint"""
    print("Request Data:", request.data)
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)
    print("Serializer errors:", serializer.errors)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """User login endpoint"""
    from django.contrib.auth import authenticate
    
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    """Get current user profile"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """Update current user profile"""
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CourseViewSet(viewsets.ModelViewSet):
    """ViewSet for Course model"""
    queryset = Course.objects.filter(is_published=True)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'category']
    ordering_fields = ['created_at', 'title', 'difficulty']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return CourseListSerializer
        return CourseDetailSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrInstructor()]
        return [AllowAny()]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category')
        difficulty = self.request.query_params.get('difficulty')
        
        if category:
            queryset = queryset.filter(category=category)
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        
        return queryset
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def enroll(self, request, pk=None):
        """Enroll in a course"""
        course = self.get_object()
        
        # Check if already enrolled
        if Enrollment.objects.filter(student=request.user, course=course).exists():
            return Response({'error': 'Already enrolled'}, status=status.HTTP_400_BAD_REQUEST)
        
        enrollment = Enrollment.objects.create(student=request.user, course=course)
        
        # Create notification
        Notification.objects.create(
            user=request.user,
            notification_type='course_enrolled',
            title='Course Enrollment',
            message=f'You have successfully enrolled in {course.title}'
        )
        
        return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def progress(self, request, pk=None):
        """Get course progress for current user"""
        course = self.get_object()
        
        try:
            enrollment = Enrollment.objects.get(student=request.user, course=course)
            progress_data = {
                'enrollment': EnrollmentSerializer(enrollment).data,
                'progress_percentage': enrollment.progress_percentage,
                'completed_lessons': LessonProgress.objects.filter(
                    enrollment=enrollment,
                    is_completed=True
                ).count(),
                'total_lessons': course.total_lessons
            }
            return Response(progress_data)
        except Enrollment.DoesNotExist:
            return Response({'error': 'Not enrolled in this course'}, status=status.HTTP_404_NOT_FOUND)


class ModuleViewSet(viewsets.ModelViewSet):
    """ViewSet for Module model"""
    queryset = Module.objects.all()
    serializer_class = ModuleSerializer
    permission_classes = [IsInstructorOrReadOnly]


class LessonViewSet(viewsets.ModelViewSet):
    """ViewSet for Lesson model"""
    queryset = Lesson.objects.all()
    serializer_class = LessonSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrInstructor()]
        return [IsAuthenticated()]
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def complete(self, request, pk=None):
        """Mark lesson as completed"""
        lesson = self.get_object()
        course = lesson.module.course
        
        # Get or create enrollment
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user,
            course=course
        )
        
        # Get or create lesson progress
        progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson=lesson
        )
        
        if not progress.is_completed:
            progress.is_completed = True
            progress.completed_at = timezone.now()
            progress.save()
            
            # Create notification
            Notification.objects.create(
                user=request.user,
                notification_type='lesson_completed',
                title='Lesson Completed',
                message=f'You completed: {lesson.title}'
            )
            
            # Check if course is completed
            if enrollment.progress_percentage == 100 and not enrollment.completed_at:
                enrollment.completed_at = timezone.now()
                enrollment.save()
                
                # Generate certificate
                certificate_id = f"WAFFLE-{uuid.uuid4().hex[:8].upper()}"
                Certificate.objects.create(
                    enrollment=enrollment,
                    certificate_id=certificate_id
                )
                
                Notification.objects.create(
                    user=request.user,
                    notification_type='certificate_issued',
                    title='Certificate Issued',
                    message=f'Congratulations! You completed {course.title}'
                )
        
        return Response(LessonProgressSerializer(progress).data)


class EnrollmentViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Enrollment model"""
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user)


class QuizViewSet(viewsets.ModelViewSet):
    """ViewSet for Quiz model"""
    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=True, methods=['post'])
    def start_attempt(self, request, pk=None):
        """Start a new quiz attempt"""
        quiz = self.get_object()
        course = quiz.lesson.module.course
        
        # Check enrollment
        try:
            enrollment = Enrollment.objects.get(student=request.user, course=course)
        except Enrollment.DoesNotExist:
            return Response({'error': 'Not enrolled in this course'}, status=status.HTTP_403_FORBIDDEN)
        
        # Check max attempts
        attempts_count = QuizAttempt.objects.filter(enrollment=enrollment, quiz=quiz).count()
        if attempts_count >= quiz.max_attempts:
            return Response({'error': 'Maximum attempts reached'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create new attempt
        attempt = QuizAttempt.objects.create(enrollment=enrollment, quiz=quiz)
        return Response(QuizAttemptSerializer(attempt).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def submit_attempt(self, request, pk=None):
        """Submit quiz answers and calculate score"""
        quiz = self.get_object()
        attempt_id = request.data.get('attempt_id')
        answers_data = request.data.get('answers', [])  # [{question_id, answer_text}]
        
        try:
            attempt = QuizAttempt.objects.get(id=attempt_id, quiz=quiz)
        except QuizAttempt.DoesNotExist:
            return Response({'error': 'Invalid attempt'}, status=status.HTTP_404_NOT_FOUND)
        
        if attempt.completed_at:
            return Response({'error': 'Attempt already submitted'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Grade answers
        total_points = 0
        earned_points = 0
        
        for answer_data in answers_data:
            question = get_object_or_404(Question, id=answer_data['question_id'], quiz=quiz)
            answer_text = answer_data['answer_text']
            
            is_correct = answer_text.strip().lower() == question.correct_answer.strip().lower()
            points = question.points if is_correct else 0
            
            Answer.objects.create(
                attempt=attempt,
                question=question,
                answer_text=answer_text,
                is_correct=is_correct,
                points_earned=points
            )
            
            total_points += question.points
            earned_points += points
        
        # Calculate score percentage
        score = int((earned_points / total_points) * 100) if total_points > 0 else 0
        attempt.score = score
        attempt.is_passed = score >= quiz.passing_score
        attempt.completed_at = timezone.now()
        attempt.save()
        
        if attempt.is_passed:
            Notification.objects.create(
                user=request.user,
                notification_type='quiz_passed',
                title='Quiz Passed',
                message=f'You passed {quiz.title} with {score}%'
            )
        
        return Response(QuizAttemptSerializer(attempt).data)


class QuizAttemptViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for QuizAttempt model"""
    serializer_class = QuizAttemptSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return QuizAttempt.objects.filter(enrollment__student=self.request.user)


class CertificateViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Certificate model"""
    serializer_class = CertificateSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Certificate.objects.filter(enrollment__student=self.request.user)


class DiscussionViewSet(viewsets.ModelViewSet):
    """ViewSet for Discussion model"""
    serializer_class = DiscussionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        course_id = self.request.query_params.get('course_id')
        if course_id:
            return Discussion.objects.filter(course_id=course_id, parent__isnull=True)
        return Discussion.objects.filter(parent__isnull=True)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NotificationViewSet(viewsets.ModelViewSet):
    """ViewSet for Notification model"""
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark notification as read"""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response(NotificationSerializer(notification).data)
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all notifications as read"""
        self.get_queryset().update(is_read=True)
        return Response({'status': 'All notifications marked as read'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics for current user"""
    user = request.user
    
    if user.role == 'student':
        enrollments = Enrollment.objects.filter(student=user)
        stats = {
            'total_courses': enrollments.count(),
            'completed_courses': enrollments.filter(completed_at__isnull=False).count(),
            'in_progress_courses': enrollments.filter(completed_at__isnull=True).count(),
            'certificates': Certificate.objects.filter(enrollment__student=user).count(),
            'recent_courses': EnrollmentSerializer(enrollments[:5], many=True).data
        }
    elif user.role == 'instructor':
        courses = Course.objects.filter(instructor=user)
        stats = {
            'total_courses': courses.count(),
            'total_students': Enrollment.objects.filter(course__instructor=user).count(),
            'published_courses': courses.filter(is_published=True).count(),
            'recent_courses': CourseListSerializer(courses[:5], many=True).data
        }
    else:
        stats = {
            'total_users': User.objects.count(),
            'total_courses': Course.objects.count(),
            'total_enrollments': Enrollment.objects.count(),
        }
    
    return Response(stats)
