import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SIZES } from '../../styles/theme';
import { commonStyles } from '../../styles/commonStyles';

export default function RegisterScreen({ navigation }) {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        password2: '',
        first_name: '',
        last_name: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();

    const handleRegister = async () => {
        if (!formData.username || !formData.email || !formData.password || !formData.password2) {
            setError('Please fill in all required fields');
            return;
        }

        if (formData.password !== formData.password2) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        setError('');
        const result = await register({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            password2: formData.password2,  // ✅ Must match serializer key
            first_name: formData.first_name,
            last_name: formData.password2 // ❌ stop sending role or any other field
        });


        if (!result.success) {
            setError(JSON.stringify(result.error));
        }

        setLoading(false);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Text style={styles.logoEmoji}>🧇</Text>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join our waffle learning community</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={commonStyles.inputLabel}>Username *</Text>
                        <TextInput
                            style={commonStyles.input}
                            placeholder="Choose a username"
                            value={formData.username}
                            onChangeText={(text) => setFormData({ ...formData, username: text })}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={commonStyles.inputLabel}>Email *</Text>
                        <TextInput
                            style={commonStyles.input}
                            placeholder="your.email@example.com"
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputContainer, styles.halfWidth]}>
                            <Text style={commonStyles.inputLabel}>First Name</Text>
                            <TextInput
                                style={commonStyles.input}
                                placeholder="First name"
                                value={formData.first_name}
                                onChangeText={(text) => setFormData({ ...formData, first_name: text })}
                            />
                        </View>

                        <View style={[styles.inputContainer, styles.halfWidth]}>
                            <Text style={commonStyles.inputLabel}>Last Name</Text>
                            <TextInput
                                style={commonStyles.input}
                                placeholder="Last name"
                                value={formData.last_name}
                                onChangeText={(text) => setFormData({ ...formData, last_name: text })}
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={commonStyles.inputLabel}>Password *</Text>
                        <TextInput
                            style={commonStyles.input}
                            placeholder="Create a password"
                            value={formData.password}
                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={commonStyles.inputLabel}>Confirm Password *</Text>
                        <TextInput
                            style={commonStyles.input}
                            placeholder="Confirm your password"
                            value={formData.password2}
                            onChangeText={(text) => setFormData({ ...formData, password2: text })}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    {error ? <Text style={commonStyles.errorText}>{error}</Text> : null}

                    <TouchableOpacity
                        style={[commonStyles.button, styles.registerButton]}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={commonStyles.buttonText}>Register</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.loginLink}
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Text style={styles.loginText}>
                            Already have an account? <Text style={styles.loginTextBold}>Login</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        padding: SIZES.padding * 2,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 20,
    },
    logoEmoji: {
        fontSize: 60,
        marginBottom: 16,
    },
    title: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    halfWidth: {
        width: '48%',
    },
    registerButton: {
        marginTop: 8,
        height: 50,
    },
    loginLink: {
        marginTop: 20,
        alignItems: 'center',
        marginBottom: 30,
    },
    loginText: {
        fontSize: SIZES.body,
        color: COLORS.textSecondary,
    },
    loginTextBold: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
});
