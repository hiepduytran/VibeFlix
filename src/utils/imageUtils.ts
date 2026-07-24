export const getImageUrl = (path: string | null | undefined, size = 'w500') => {
  if (!path || path === '') {
    return 'https://via.placeholder.com/500x750?text=No+Image';
  }
  return path;
};