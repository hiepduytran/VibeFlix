import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Profile } from '../../types';

interface ProfileState {
  activeProfile: Profile | null;
}

const initialState: ProfileState = {
  activeProfile: null,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setActiveProfile: (state, action: PayloadAction<Profile>) => {
      state.activeProfile = action.payload;
    },
    clearActiveProfile: (state) => {
      state.activeProfile = null;
    },
  },
});

export const { setActiveProfile, clearActiveProfile } = profileSlice.actions;
export default profileSlice.reducer;
