import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ImageBackground, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { auth } from '../config/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { COLORS } from '../theme';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);

  const handleAuth = async () => {
    if (!email || !password) {
      setError('Please enter a valid email and password.');
      return;
    }
    
    setError('');
    setIsLoading(true);

    try {
      if (isLoginMode) {
        // Đăng nhập
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Đăng ký
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (error: unknown) {
      let errorMsg = 'Authentication failed. Please try again.';
      if (error instanceof Error) {
        // @ts-ignore
        const code = error.code;
        if (code === 'auth/user-not-found') errorMsg = 'No user found with this email.';
        if (code === 'auth/wrong-password') errorMsg = 'Incorrect password.';
        if (code === 'auth/email-already-in-use') errorMsg = 'Email is already registered.';
        if (code === 'auth/weak-password') errorMsg = 'Password should be at least 6 characters.';
        if (code === 'auth/invalid-email') errorMsg = 'Invalid email address.';
      }
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ImageBackground
        source={{ uri: 'https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-fa474c3161f6/a5fe2aa2-f673-455a-bd5b-b98a14b519e4/VN-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg' }}
        style={styles.backgroundImage}
      >
        <View style={styles.overlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.formContainer}
          >
            <Text style={styles.logo}>VibeFlix</Text>
            
            <View style={styles.card}>
              <Text style={styles.title}>{isLoginMode ? 'Sign In' : 'Sign Up'}</Text>
              
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#8c8c8c"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#8c8c8c"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              
              <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator color={COLORS.text} />
                ) : (
                  <Text style={styles.buttonText}>{isLoginMode ? 'Sign In' : 'Sign Up'}</Text>
                )}
              </TouchableOpacity>

              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>
                  {isLoginMode ? 'New to VibeFlix? ' : 'Already have an account? '}
                </Text>
                <TouchableOpacity onPress={() => {
                  setIsLoginMode(!isLoginMode);
                  setError('');
                }}>
                  <Text style={styles.signupLink}>
                    {isLoginMode ? 'Sign up now.' : 'Sign in now.'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  logo: {
    color: COLORS.primary,
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 50,
  },
  card: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    padding: 30,
    borderRadius: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 28,
  },
  errorText: {
    color: '#e87c03',
    marginBottom: 16,
    fontSize: 14,
  },
  input: {
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: 4,
    padding: 16,
    color: COLORS.text,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupContainer: {
    flexDirection: 'row',
    marginTop: 60,
  },
  signupText: {
    color: '#737373',
    fontSize: 16,
  },
  signupLink: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '500',
  }
});

export default LoginScreen;