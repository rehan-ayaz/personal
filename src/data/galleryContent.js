const originalGallery = [
  {
    id: '01',
    src: '/gallery/gallery-01.jpg',
    alt: 'Rehan Ayaz with colleagues at WordCamp Conference',
    title: 'WordCamp Community',
    category: 'Conference',
    width: { desktop: 'clamp(12.5rem, 17vw, 17rem)', mobile: '38vw' },
    aspectRatio: '1.5 / 1',
    bgTone: '#E2E8F0',
    darkBgTone: '#1E293B',
    position: { desktop: [0.15, 0.22], mobile: [0.26, 0.16] }
  },
  {
    id: '02',
    src: '/gallery/gallery-02.jpg',
    alt: 'Rehan Ayaz at a formal celebration gathering',
    title: 'Celebration & Milestones',
    category: 'Gathering',
    width: { desktop: 'clamp(7.5rem, 9.5vw, 9.5rem)', mobile: '28vw' },
    aspectRatio: '0.56 / 1',
    bgTone: '#F5EBE6',
    darkBgTone: '#3B231A',
    position: { desktop: [0.92, 0.51], mobile: [0.74, 0.23] }
  },
  {
    id: '03',
    src: '/gallery/gallery-03.jpg',
    alt: 'WordPress Community Meetup celebration with badge',
    title: 'Code Is Poetry',
    category: 'WordPress Meetup',
    width: { desktop: 'clamp(12rem, 16vw, 16rem)', mobile: '38vw' },
    aspectRatio: '1.33 / 1',
    bgTone: '#E0F2FE',
    darkBgTone: '#0C4A6E',
    position: { desktop: [0.83, 0.20], mobile: [0.26, 0.33] }
  },
  {
    id: '04',
    src: '/gallery/gallery-04.jpg',
    alt: 'Rehan Ayaz at WordCamp keynote stage backdrop',
    title: 'A Future For Everyone',
    category: 'WordCamp Stage',
    width: { desktop: 'clamp(12rem, 16vw, 16rem)', mobile: '38vw' },
    aspectRatio: '1.5 / 1',
    bgTone: '#EDE9FE',
    darkBgTone: '#2E1065',
    position: { desktop: [0.08, 0.50], mobile: [0.26, 0.69] }
  },
  {
    id: '05',
    src: '/gallery/gallery-06.jpg',
    alt: 'Casual office celebration and cake with colleagues',
    title: 'Team Bonding',
    category: 'Office Culture',
    width: { desktop: 'clamp(13rem, 18vw, 18rem)', mobile: '40vw' },
    aspectRatio: '1.78 / 1',
    bgTone: '#FEF3C7',
    darkBgTone: '#451A03',
    position: { desktop: [0.17, 0.79], mobile: [0.74, 0.86] }
  },
  {
    id: '06',
    src: '/gallery/gallery-07.jpg',
    alt: 'Addiz Tech milestone celebration with team cake',
    title: 'Addiz Tech Milestones',
    category: 'Celebration',
    width: { desktop: 'clamp(8.5rem, 11vw, 11rem)', mobile: '30vw' },
    aspectRatio: '0.75 / 1',
    bgTone: '#ECFDF5',
    darkBgTone: '#064E3B',
    position: { desktop: [0.50, 0.81], mobile: [0.74, 0.69] }
  },
  {
    id: '07',
    src: '/gallery/gallery-08.jpg',
    alt: 'Birthday and team milestone celebration moment',
    title: 'Milestone Memories',
    category: 'Memories',
    width: { desktop: 'clamp(8.5rem, 11vw, 11rem)', mobile: '30vw' },
    aspectRatio: '0.75 / 1',
    bgTone: '#F0FDF4',
    darkBgTone: '#14532D',
    position: { desktop: [0.83, 0.80], mobile: [0.26, 0.87] }
  }
];

export const galleryPhotos = originalGallery.map(({ id, src, alt, title, category }) => ({ id, src, alt, title, category }));
export const galleryLayouts = originalGallery.map(({ width, aspectRatio, bgTone, darkBgTone, position }) => ({ width, aspectRatio, bgTone, darkBgTone, position }));
