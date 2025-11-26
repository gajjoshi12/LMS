// MyCoursesScreen.js - Shows enrolled courses
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { enrollmentsAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS } from '../../styles/theme';
import { commonStyles } from '../../styles/commonStyles';

export default function MyCoursesScreen({ navigation }) {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEnrollments();
    }, []);

    const fetchEnrollments = async () => {
        try {
            const response = await enrollmentsAPI.getMyCourses();
            setEnrollments(response.data.results || response.data);
        } catch (error) {
            console.error('Error fetching enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderCourseCard = ({ item }) => (
        <TouchableOpacity
            style={styles.courseCard}
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.course.id })}
        >
            <View style={styles.courseThumbnail}>
                <Text style={styles.thumbnailEmoji}>🧇</Text>
            </View>
            <View style={styles.courseInfo}>
                <Text style={styles.courseTitle}>{item.course.title}</Text>
                <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${item.progress}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{item.progress}%</Text>
                </View>
                {item.completed_at && (
                    <View style={styles.completedBadge}>
                        <Text style={styles.completedText}>✓ Completed</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={commonStyles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={commonStyles.container}>
            <FlatList
                data={enrollments}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderCourseCard}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>📚</Text>
                        <Text style={styles.emptyText}>No enrolled courses yet</Text>
                        <TouchableOpacity
                            style={commonStyles.button}
                            onPress={() => navigation.navigate('Courses')}
                        >
                            <Text style={commonStyles.buttonText}>Browse Courses</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    listContainer: {
        padding: SIZES.padding,
    },
    courseCard: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.borderRadius,
        marginBottom: SIZES.margin,
        overflow: 'hidden',
        ...SHADOWS.medium,
    },
    courseThumbnail: {
        height: 100,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    thumbnailEmoji: {
        fontSize: 50,
    },
    courseInfo: {
        padding: SIZES.padding,
    },
    courseTitle: {
        fontSize: SIZES.h4,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 12,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    progressBar: {
        flex: 1,
        height: 8,
        backgroundColor: COLORS.lightGray,
        borderRadius: 4,
        overflow: 'hidden',
        marginRight: 12,
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.secondary,
    },
    progressText: {
        fontSize: SIZES.small,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    completedBadge: {
        backgroundColor: COLORS.success,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginTop: 12,
    },
    completedText: {
        color: COLORS.white,
        fontSize: SIZES.small,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyEmoji: {
        fontSize: 80,
        marginBottom: 20,
    },
    emptyText: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        marginBottom: 24,
    },
});
