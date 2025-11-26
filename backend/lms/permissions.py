from rest_framework import permissions


class IsAdminOrInstructor(permissions.BasePermission):
    """Allow access to admin and instructor users"""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and \
               request.user.role in ['admin', 'instructor']


class IsInstructorOrReadOnly(permissions.BasePermission):
    """Allow instructors to edit, others to read"""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and \
               request.user.role in ['admin', 'instructor']


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Allow owners to edit their own objects"""
    
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user or request.user.role == 'admin'


class IsEnrolled(permissions.BasePermission):
    """Check if user is enrolled in the course"""
    
    def has_object_permission(self, request, view, obj):
        from .models import Enrollment
        
        # Get the course from different object types
        course = None
        if hasattr(obj, 'course'):
            course = obj.course
        elif hasattr(obj, 'module'):
            course = obj.module.course
        elif hasattr(obj, 'lesson'):
            course = obj.lesson.module.course
        
        if not course:
            return False
        
        # Check if user is enrolled or is instructor/admin
        if request.user.role in ['admin', 'instructor']:
            return True
        
        return Enrollment.objects.filter(
            student=request.user,
            course=course,
            is_active=True
        ).exists()
