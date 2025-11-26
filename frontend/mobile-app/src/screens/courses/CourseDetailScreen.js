// CourseDetailScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { coursesAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS } from '../../styles/theme';
import { commonStyles } from '../../styles/commonStyles';

export default function CourseDetailScreen({ route, navigation }) {
    const { courseId } = route.params;
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        fetchCourseDetail();
    }, []);

    const fetchCourseDetail = async () => {
        try {
            const response = await coursesAPI.getById(courseId);
            setCourse(response.data);
        } catch (error) {
            console.error('Error fetching course:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        try {
            setEnrolling(true);
            await coursesAPI.enroll(courseId);
            Alert.alert('Success', 'You have enrolled in this course!');
            fetchCourseDetail();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to enroll');
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) {
        return (
            <View style={commonStyles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.header}>
                <Text style={styles.thumbnailEmoji}>🧇</Text>
                <Text style={styles.title}>{course.title}</Text>
                <Text style={styles.instructor}>by {course.instructor.first_name} {course.instructor.last_name}</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.description}>{course.description}</Text>

                <View style={styles.metaContainer}>
                    <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>Duration</Text>
                        <Text style={styles.metaValue}>{course.duration_hours} hours</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>Difficulty</Text>
                        <Text style={styles.metaValue}>{course.difficulty}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>Students</Text>
                        <Text style={styles.metaValue}>{course.total_enrollments}</Text>
                    </View>
                </View>

                {course.modules && course.modules.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>Course Content</Text>
                        {course.modules.map((module, index) => (
                            <View key={module.id} style={styles.moduleCard}>
                                <Text style={styles.moduleTitle}>
                                    {index + 1}. {module.title}
                                </Text>
                                <Text style={styles.lessonCount}>{module.lessons_count} lessons</Text>
                            </View>
                        ))}
                    </>
                )}

                {!course.is_enrolled ? (
                    <TouchableOpacity
                        style={[commonStyles.button, styles.enrollButton]}
                        onPress={handleEnroll}
                        disabled={enrolling}
                    >
                        {enrolling ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={commonStyles.buttonText}>Enroll Now</Text>
                        )}
                    </TouchableOpacity>
                ) : (
                    <View style={styles.enrolledBadge}>
                        <Text style={styles.enrolledText}>✓ Enrolled</Text>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: COLORS.primaryLight,
        padding: SIZES.padding * 2,
        alignItems: 'center',
    },
    thumbnailEmoji: {
        fontSize: 80,
        marginBottom: 16,
    },
    title: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: COLORS.white,
        textAlign: 'center',
        marginBottom: 8,
    },
    instructor: {
        fontSize: SIZES.body,
        color: COLORS.white,
    },
    content: {
        padding: SIZES.padding,
    },
    sectionTitle: {
        fontSize: SIZES.h3,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginTop: 20,
        marginBottom: 12,
    },
    description: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        lineHeight: 24,
    },
    metaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 20,
        padding: 16,
        backgroundColor: COLORS.white,
        borderRadius: SIZES.borderRadius,
        ...SHADOWS.small,
    },
    metaItem: {
        alignItems: 'center',
    },
    metaLabel: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    metaValue: {
        fontSize: SIZES.h4,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    moduleCard: {
        backgroundColor: COLORS.white,
        padding: SIZES.padding,
        borderRadius: SIZES.borderRadius,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    moduleTitle: {
        fontSize: SIZES.body,
        fontWeight: '600',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    lessonCount: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
    },
    enrollButton: {
        marginTop: 24,
        marginBottom: 40,
    },
    enrolledBadge: {
        backgroundColor: COLORS.success,
        padding: 16,
        borderRadius: SIZES.borderRadius,
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 40,
    },
    enrolledText: {
        color: COLORS.white,
        fontSize: SIZES.h4,
        fontWeight: 'bold',
    },
});
