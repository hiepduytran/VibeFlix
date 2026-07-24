import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity, ActivityIndicator, Alert, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { AVATARS } from '../constants/avatars';
import { COLORS } from '../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

const EditProfileScreen = ({ route, navigation }: Props) => {
  const { profile, profiles } = route.params;

  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Profile name cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        Alert.alert('Error', 'User not authenticated.');
        setIsSaving(false);
        return;
      }
      const docRef = doc(db, 'users', uid);
      
      const updatedProfiles = profiles.map(p => {
        if (p.id === profile.id) {
          return { ...p, name, avatar };
        }
        return p;
      });

      await updateDoc(docRef, { profiles: updatedProfiles });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile.');
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (profiles.length <= 1) {
      Alert.alert('Error', 'You must have at least one profile.');
      return;
    }

    Alert.alert(
      'Delete Profile',
      'Are you sure you want to delete this profile? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            setIsSaving(true);
            try {
              const uid = auth.currentUser?.uid;
              if (!uid) {
                Alert.alert('Error', 'User not authenticated.');
                setIsSaving(false);
                return;
              }
              const docRef = doc(db, 'users', uid);
              const updatedProfiles = profiles.filter(p => p.id !== profile.id);
              
              await updateDoc(docRef, { profiles: updatedProfiles });
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete profile.');
              setIsSaving(false);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={isSaving}>
          {isSaving ? <ActivityIndicator color={COLORS.primary} /> : <Text style={styles.saveText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TouchableOpacity onPress={() => setIsModalVisible(true)} style={styles.avatarContainer}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
          <View style={styles.editIconContainer}>
            <Ionicons name="pencil" size={20} color={COLORS.text} />
          </View>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Profile Name"
          placeholderTextColor={COLORS.textSecondary}
          maxLength={20}
        />

        {profiles.length > 1 && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteText}>Delete Profile</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={isModalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Avatar</Text>
            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.avatarGrid}>
            {AVATARS.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                onPress={() => {
                  setAvatar(item);
                  setIsModalVisible(false);
                }}
                style={[styles.avatarOption, avatar === item && styles.avatarOptionSelected]}
              >
                <Image source={{ uri: item }} style={styles.avatarImage} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceHighlight,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  saveText: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 30,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  editIconContainer: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.surfaceHighlight,
    color: COLORS.text,
    fontSize: 18,
    padding: 15,
    borderRadius: 4,
    marginBottom: 30,
  },
  deleteButton: {
    width: '100%',
    padding: 15,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  deleteText: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceHighlight,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 16,
    gap: 15,
  },
  avatarOption: {
    borderWidth: 2,
    borderColor: COLORS.transparent,
    borderRadius: 6,
    padding: 2,
  },
  avatarOptionSelected: {
    borderColor: COLORS.primary,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 4,
  }
});

export default EditProfileScreen;