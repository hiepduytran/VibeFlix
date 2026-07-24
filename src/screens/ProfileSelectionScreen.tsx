import { RootStackParamList, Media, Profile } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { setActiveProfile } from '../store/slices/profileSlice';
import { auth, db } from '../config/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { AVATARS } from '../constants/avatars';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../theme';

const ProfileSelectionScreen = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const fetchProfiles = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists() && docSnap.data().profiles) {
      const loadedProfiles = docSnap.data().profiles.map((p: Profile, index: number) => {
        if (p.avatar && p.avatar.includes('nflxso.net')) {
          return { ...p, avatar: AVATARS[index % AVATARS.length] };
        }
        return p;
      });
      setProfiles(loadedProfiles);
    } else {
      const defaultProfile = {
        id: Date.now().toString(),
        name: 'User 1',
        avatar: AVATARS[0]
      };
      await setDoc(docRef, { profiles: [defaultProfile] }, { merge: true });
      setProfiles([defaultProfile]);
    }
    setIsLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfiles();
    }, [])
  );

  const handleSelectProfile = (profile: Profile) => {
    if (isEditMode) {
      navigation.navigate('EditProfile', { profile, profiles });
    } else {
      dispatch(setActiveProfile(profile));
    }
  };

  const handleAddProfile = async () => {
    if (profiles.length >= 5) {
      Alert.alert('Limit Reached', 'You can only have up to 5 profiles.');
      return;
    }

    const newProfile = {
      id: Date.now().toString(),
      name: `User ${profiles.length + 1}`,
      avatar: AVATARS[profiles.length % AVATARS.length]
    };

    setIsLoading(true);
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setIsLoading(false);
      return;
    }
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      profiles: arrayUnion(newProfile)
    });
    setProfiles([...profiles, newProfile]);
    setIsLoading(false);
  };

  const handleSignOut = () => {
    signOut(auth);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>VibeFlix</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => setIsEditMode(!isEditMode)} style={styles.iconBtn}>
            <Ionicons name={isEditMode ? "checkmark" : "pencil"} size={24} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSignOut} style={styles.iconBtn}>
            <Ionicons name="log-out-outline" size={28} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{isEditMode ? 'Manage Profiles' : "Who's watching?"}</Text>
        
        <View style={styles.grid}>
          {profiles.map((profile) => (
            <TouchableOpacity 
              key={profile.id} 
              style={styles.profileContainer}
              onPress={() => handleSelectProfile(profile)}
            >
              <View style={styles.avatarWrapper}>
                <Image 
                  source={{ uri: profile.avatar }} 
                  style={[styles.avatar, isEditMode && styles.avatarEditing]} 
                />
                {isEditMode && (
                  <View style={styles.editOverlay}>
                    <Ionicons name="pencil" size={30} color={COLORS.text} />
                  </View>
                )}
              </View>
              <Text style={styles.name}>{profile.name}</Text>
            </TouchableOpacity>
          ))}
          
          {profiles.length < 5 && (
            <TouchableOpacity style={styles.profileContainer} onPress={handleAddProfile}>
              <View style={styles.addAvatar}>
                <Ionicons name="add" size={50} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.name}>Add Profile</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  logo: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginLeft: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '500',
    marginBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 300,
  },
  profileContainer: {
    alignItems: 'center',
    margin: 15,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 4,
  },
  avatarEditing: {
    opacity: 0.5,
  },
  editOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addAvatar: {
    width: 100,
    height: 100,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.surfaceHighlight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  name: {
    color: COLORS.textSecondary,
    fontSize: 16,
  }
});

export default ProfileSelectionScreen;