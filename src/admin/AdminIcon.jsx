import React from 'react';

const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  home: 'M3 10.5 12 3l9 7.5 M5.5 9v11h13V9 M10 20v-6h4v6',
  posts: 'M5 3h14v18H5z M8.5 7.5h7 M8.5 11.5h7 M8.5 15.5H13',
  media: 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M16.5 8.5h.01',
  pages: 'M8 3h8l4 4v11H8z M16 3v5h4 M4 6v15h13',
  comments: 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2z M8 9h8 M8 12.5h5',
  layout: 'M3 4h18v16H3z M3 8h18 M3 16h18',
  forms: 'M9 4H5v16h14V4h-4 M9 3h6v4H9z M8 11h8 M8 15h6',
  menus: 'M4 6h16 M4 12h16 M4 18h16',
  palette: 'M12 3a9 9 0 1 0 0 18h1a1.8 1.8 0 0 0 1-3.3 1.5 1.5 0 0 1 .8-2.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z M7.5 10h.01 M10.5 7h.01 M15 7.5h.01 M17.5 11h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  tools: 'M21 7a5 5 0 0 1-6.6 4.8l-7.9 7.9a2.1 2.1 0 0 1-3-3l7.9-7.9A5 5 0 0 1 17 2.2L14 5.4l.6 3 3 .6 3.2-3.1L21 7z',
  shield: 'm12 3 7 3v5c0 4.6-2.8 8-7 10-4.2-2-7-5.4-7-10V6z M9 12l2 2 4-4',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  settings: 'M9 3h6l.7 2.6 2 .9 2.4-.8 2 3.6-1.8 1.9v1.7l1.8 1.9-2 3.6-2.4-.8-2 .9L15 21H9l-.7-2.5-2-.9-2.4.8-2-3.6L3.7 13v-1.8L2 9.3l2-3.6 2.4.8 2-.9z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  search: 'M20 20l-4.3-4.3 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z',
  plus: 'M12 5v14 M5 12h14',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4',
  sidebar: 'M3 4h18v16H3z M9 4v16',
  chevron: 'm10 6 6 6-6 6',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20z',
  expand: 'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5',
  shrink: 'M3 8h5V3 M21 8h-5V3 M16 21v-5h5 M8 21v-5H3',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4 M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20.4 15.5A8.7 8.7 0 0 1 8.5 3.6 8.8 8.8 0 1 0 20.4 15.5z',
  apps: 'M4 4h4v4H4z M10 4h4v4h-4z M16 4h4v4h-4z M4 10h4v4H4z M10 10h4v4h-4z M16 10h4v4h-4z M4 16h4v4H4z M10 16h4v4h-4z M16 16h4v4h-4z',
  cart: 'M2 3h3l3.2 12h10.3l2.5-8H6 M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  bell: 'M18 8a6 6 0 1 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8 M10 20a2 2 0 0 0 4 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  external: 'M13 4h7v7 M20 4l-9 9 M10 5H4v15h15v-6',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  logout: 'M10 4H4v16h6 M9 12h12 M17 8l4 4-4 4',
};

export default function AdminIcon({ name }) {
  return <svg className="admin-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth={name === 'more' ? 2.7 : 1.55} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={paths[name]} />
  </svg>;
}

