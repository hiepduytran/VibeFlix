export interface Media {
  id: string;
  kinocheck_id?: string;
  title: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  channel?: string;
  genres?: string[];
  vote_average?: number | null;
  progress?: number;
  duration?: number;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  Detail: { media: Media };
  Player: { videoId: string; media?: Media; startSeconds?: number };
  Login: undefined;
  ProfileSelection: undefined;
  EditProfile: { profile: Profile; profiles: Profile[] };
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  'My List': undefined;
};
