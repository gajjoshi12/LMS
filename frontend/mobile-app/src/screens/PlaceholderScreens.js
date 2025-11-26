// Simple placeholder screens for remaining functionality
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../styles/theme';
import { commonStyles } from '../styles/commonStyles';


// LessonScreen
export function LessonScreen({ route }) {
    const { lessonId } = route.params;
    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>📖</Text>
                <Text style={styles.placeholderText}>Lesson Content</Text>
                <Text style={styles.placeholderSubtext}>Lesson ID: {lessonId}</Text>
                <Text style={styles.placeholderInfo}>
                    This screen would display video/text lesson content and allow marking as complete.
                </Text>
            </View>
        </ScrollView>
    );
}

// QuizScreen
export function QuizScreen({ route }) {
    const { quizId } = route.params;
    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>📝</Text>
                <Text style={styles.placeholderText}>Quiz</Text>
                <Text style={styles.placeholderSubtext}>Quiz ID: {quizId}</Text>
                <Text style={styles.placeholderInfo}>
                    This screen would display quiz questions and handle submissions.
                </Text>
            </View>
        </ScrollView>
    );
}

// QuizResultScreen
export function QuizResultScreen({ route }) {
    const { attemptId } = route.params;
    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>🎯</Text>
                <Text style={styles.placeholderText}>Quiz Results</Text>
                <Text style={styles.placeholderSubtext}>Attempt ID: {attemptId}</Text>
                <Text style={styles.placeholderInfo}>
                    This screen would show quiz score and correct answers.
                </Text>
            </View>
        </ScrollView>
    );
}

// ProfileScreen
export function ProfileScreen({ navigation }) {
    const { user, logout } = useAuth();

    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.profileHeader}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {user?.first_name?.[0] || user?.username?.[0] || '?'}
                    </Text>
                </View>
                <Text style={styles.profileName}>
                    {user?.first_name} {user?.last_name}
                </Text>
                <Text style={styles.profileEmail}>{user?.email}</Text>
                <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>{user?.role}</Text>
                </View>
            </View>

            <View style={styles.menuContainer}>
                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('Progress')}
                >
                    <Text style={styles.menuItemText}>📊 My Progress</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <Text style={styles.menuItemText}>🏆 Certificates</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <Text style={styles.menuItemText}>⚙️ Settings</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.menuItem, styles.logoutButton]}
                    onPress={logout}
                >
                    <Text style={[styles.menuItemText, styles.logoutText]}>🚪 Logout</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

// ProgressScreen
export function ProgressScreen() {
    return (
        <ScrollView style={commonStyles.container}>
            <View style={styles.placeholder}>
                <Text style={styles.placeholderEmoji}>📈</Text>
                <Text style={styles.placeholderText}>Progress Dashboard</Text>
                <Text style={styles.placeholderInfo}>
                    This screen would show detailed progress statistics, charts, and achievements.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    placeholderEmoji: {
        fontSize: 80,
        marginBottom: 20,
    },
    placeholderText: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    placeholderSubtext: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        marginBottom: 20,
    },
    placeholderInfo: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },
    profileHeader: {
        backgroundColor: COLORS.primary,
        padding: 40,
        alignItems: 'center',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    profileName: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: 8,
    },
    profileEmail: {
        fontSize: SIZES.body,
        color: COLORS.white,
        marginBottom: 12,
    },
    roleBadge: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 12,
    },
    roleText: {
        color: COLORS.white,
        fontSize: SIZES.small,
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    menuContainer: {
        padding: SIZES.padding,
    },
    menuItem: {
        backgroundColor: COLORS.white,
        padding: 16,
        borderRadius: SIZES.borderRadius,
        marginBottom: 12,
    },
    menuItemText: {
        fontSize: SIZES.body,
        color: COLORS.textPrimary,
        fontWeight: '600',
    },
    logoutButton: {
        backgroundColor: COLORS.error,
        marginTop: 20,
    },
    logoutText: {
        color: COLORS.white,
    },
});

export default {
    LessonScreen,
    QuizScreen,
    QuizResultScreen,
    ProfileScreen,
    ProgressScreen,
};
