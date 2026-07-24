import { RootState } from '../store';
import { Media } from '../types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { store } from '../store';

import { useSelector } from 'react-redux';

// Lấy danh sách phim từ Firestore theo từng Profile
export const useMyList = () => {
  const activeProfile = useSelector((state: RootState) => state.profile.activeProfile);

  return useQuery({
    queryKey: ['myList', auth.currentUser?.uid, activeProfile?.id],
    queryFn: async () => {
      const uid = auth.currentUser?.uid;
      const profileId = activeProfile?.id;
      if (!uid || !profileId) return [];
      
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Lấy danh sách phim của profile tương ứng, nếu chưa có thì mảng rỗng
        return (data[`myList_${profileId}`] || []) as Media[];
      } else {
        return [] as Media[];
      }
    },
    enabled: !!auth.currentUser?.uid && !!activeProfile?.id, 
    retry: false, 
  });
};

// Thêm hoặc xóa phim khỏi Firestore theo từng Profile
export const useToggleMyList = () => {
  const queryClient = useQueryClient();
  const activeProfile = useSelector((state: RootState) => state.profile.activeProfile);

  return useMutation({
    mutationFn: async ({ media, isAdding }: { media: Media, isAdding: boolean }) => {
      const uid = auth.currentUser?.uid;
      const profileId = activeProfile?.id;
      if (!uid || !profileId) throw new Error('User or Profile missing');

      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);

      const listKey = `myList_${profileId}`;

      if (!docSnap.exists()) {
        await setDoc(docRef, { [listKey]: [] }, { merge: true });
      }

      if (isAdding) {
        await updateDoc(docRef, {
          [listKey]: arrayUnion(media)
        });
      } else {
        const currentData = docSnap.exists() ? docSnap.data()[listKey] || [] : [];
        const newMovies = currentData.filter((m: Media) => m.id !== media.id);
        await updateDoc(docRef, {
          [listKey]: newMovies
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myList', auth.currentUser?.uid, activeProfile?.id] });
    }
  });
};
