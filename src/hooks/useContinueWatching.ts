import { RootState } from '../store';
import { Media } from '../types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, setDoc, updateDoc, deleteField } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { useSelector } from 'react-redux';

export const useContinueWatching = () => {
  const activeProfile = useSelector((state: RootState) => state.profile.activeProfile);

  return useQuery({
    queryKey: ['continueWatching', auth.currentUser?.uid, activeProfile?.id],
    queryFn: async () => {
      const uid = auth.currentUser?.uid;
      const profileId = activeProfile?.id;
      if (!uid || !profileId) return [];
      
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const watchingData = data[`continueWatching_${profileId}`] || {};
        // Convert object to array and sort by updatedAt descending
        const arrayData = Object.values(watchingData) as (Media & { updatedAt: number })[];
        return arrayData.sort((a, b) => b.updatedAt - a.updatedAt) as Media[];
      } else {
        return [] as Media[];
      }
    },
    enabled: !!auth.currentUser?.uid && !!activeProfile?.id, 
    retry: false, 
  });
};

export const useUpdateContinueWatching = () => {
  const queryClient = useQueryClient();
  const activeProfile = useSelector((state: RootState) => state.profile.activeProfile);

  return useMutation({
    mutationFn: async ({ media, progress, duration }: { media: Media, progress: number, duration: number }) => {
      const uid = auth.currentUser?.uid;
      const profileId = activeProfile?.id;
      if (!uid || !profileId) throw new Error('User or Profile missing');

      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      const watchKey = `continueWatching_${profileId}`;

      // Initialize the document if it doesn't exist at all
      if (!docSnap.exists()) {
        await setDoc(docRef, { [watchKey]: {} }, { merge: true });
      }

      await updateDoc(docRef, {
        [`${watchKey}.${media.id}`]: {
          ...media,
          progress,
          duration,
          updatedAt: Date.now()
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['continueWatching', auth.currentUser?.uid, activeProfile?.id] });
    }
  });
};

export const useRemoveContinueWatching = () => {
  const queryClient = useQueryClient();
  const activeProfile = useSelector((state: RootState) => state.profile.activeProfile);

  return useMutation({
    mutationFn: async (mediaId: string) => {
      const uid = auth.currentUser?.uid;
      const profileId = activeProfile?.id;
      if (!uid || !profileId) throw new Error('User or Profile missing');

      const docRef = doc(db, 'users', uid);
      const watchKey = `continueWatching_${profileId}`;

      await updateDoc(docRef, {
        [`${watchKey}.${mediaId}`]: deleteField()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['continueWatching', auth.currentUser?.uid, activeProfile?.id] });
    }
  });
};
