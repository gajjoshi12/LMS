import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    TextInput,
    Image,
} from 'react-native';
import { coursesAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS } from '../../styles/theme';
import { commonStyles } from '../../styles/commonStyles';

export default function CourseListScreen({ navigation }) {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { value: 'all', label: 'All' },
        { value: 'recipes', label: 'Recipes' },
        { value: 'techniques', label: 'Techniques' },
        { value: 'safety', label: 'Safety' },
        { value: 'business', label: 'Business' },
    ];

    useEffect(() => {
        fetchCourses();
    }, [selectedCategory]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
            const response = await coursesAPI.getAll(params);
            setCourses(response.data.results || response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredCourses = courses.filter((course) =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderCourseCard = ({ item }) => (
        <TouchableOpacity
            style={styles.courseCard}
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
        >
            <View style={styles.courseThumbnail}>
                <Text style={styles.thumbnailEmoji}>🧇</Text>
            </View>
            <View style={styles.courseInfo}>
                <Text style={styles.courseTitle}>{item.title}</Text>
                <Text style={styles.courseDescription} numberOfLines={2}>
                    {item.description}
                </Text>
                <View style={styles.courseMetaContainer}>
                    <View style={styles.courseMeta}>
                        <Text style={styles.metaText}>👨‍🏫 {item.instructor_name}</Text>
                    </View>
                    <View style={styles.courseMeta}>
                        <Text style={styles.metaText}>⏱️ {item.duration_hours}h</Text>
                    </View>
                </View>
                <View style={styles.badgeContainer}>
                    <View style={[styles.badge, styles.categoryBadge]}>
                        <Text style={styles.badgeText}>{item.category}</Text>
                    </View>
                    <View style={[styles.badge, styles.difficultyBadge]}>
                        <Text style={styles.badgeText}>{item.difficulty}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={commonStyles.container}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search courses..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Category Filter */}
            <View style={styles.categoryContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={categories}
                    keyExtractor={(item) => item.value}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.categoryButton,
                                selectedCategory === item.value && styles.categoryButtonActive,
                            ]}
                            onPress={() => setSelectedCategory(item.value)}
                        >
                            <Text
                                style={[
                                    styles.categoryButtonText,
                                    selectedCategory === item.value && styles.categoryButtonTextActive,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* Courses List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredCourses}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCourseCard}
                    contentContainerStyle={styles.listContainer}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No courses found</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    searchContainer: {
        padding: SIZES.padding,
        backgroundColor: COLORS.white,
    },
    searchInput: {
        backgroundColor: COLORS.background,
        borderRadius: SIZES.borderRadius,
        padding: 12,
        fontSize: SIZES.body,
    },
    categoryContainer: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SIZES.padding,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.lightGray,
    },
    categoryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginRight: 8,
        borderRadius: 20,
        backgroundColor: COLORS.background,
    },
    categoryButtonActive: {
        backgroundColor: COLORS.primary,
    },
    categoryButtonText: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
        fontWeight: '600',
    },
    categoryButtonTextActive: {
        color: COLORS.white,
    },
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
        height: 120,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    thumbnailEmoji: {
        fontSize: 60,
    },
    courseInfo: {
        padding: SIZES.padding,
    },
    courseTitle: {
        fontSize: SIZES.h4,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    courseDescription: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
        marginBottom: 12,
        lineHeight: 20,
    },
    courseMetaContainer: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    courseMeta: {
        marginRight: 16,
    },
    metaText: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
    },
    badgeContainer: {
        flexDirection: 'row',
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 8,
    },
    categoryBadge: {
        backgroundColor: COLORS.secondaryLight,
    },
    difficultyBadge: {
        backgroundColor: COLORS.primaryLight,
    },
    badgeText: {
        fontSize: SIZES.tiny,
        color: COLORS.textPrimary,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
    },
});
