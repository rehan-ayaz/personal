import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';

/**
 * Header component featuring site logo, synchronous theme toggle button,
 * and slide-out full navigation menu drawer.
 * Fully global and interactive across both Homepage and all inner routes.
 */
export default function Header() {
  const copy = useSiteSection('Header');
  const profile = useSiteContent().personalInfo;
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('selected-theme');
      if (saved) return saved;
      return document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    }
    return 'light';
  });

  // Keep body class and localStorage synchronized with theme state
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
      localStorage.setItem('selected-theme', 'dark');
      localStorage.setItem('selected-icon', 'ri-sun-fill');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('selected-theme', 'light');
      localStorage.setItem('selected-icon', 'ri-moon-clear-fill');
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    }
  }, [theme]);

  // Window scroll detection for sticky blurred header
  useEffect(() => {
    const handleScroll = () => {
      const top =
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        window.scrollY ||
        (window.smoother ? window.smoother.scrollTop() : 0) ||
        0;
      setIsScrolled(top > 15);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Instant response theme toggle handler
  const toggleTheme = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const isCurrentlyDark = document.body.classList.contains('dark-theme');
    const nextTheme = isCurrentlyDark ? 'light' : 'dark';

    if (nextTheme === 'dark') {
      document.body.classList.add('dark-theme');
      localStorage.setItem('selected-theme', 'dark');
      localStorage.setItem('selected-icon', 'ri-sun-fill');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('selected-theme', 'light');
      localStorage.setItem('selected-icon', 'ri-moon-clear-fill');
    }

    setTheme(nextTheme);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: nextTheme } }));
    }
  };

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Close menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock body scroll when menu is active
  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMenuOpen]);

  const openMenu = () => setIsMenuOpen(true);
  const closeMenu = () => setIsMenuOpen(false);

  const handleNavClick = (path) => {
    setIsMenuOpen(false);
    if (location.pathname === path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 7 Main Pages strictly in the exact order requested
  const navItems = copy.listNavitems;

  const isItemActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      <header
        className={`ra-header header ${isScrolled ? 'active is-scrolled' : ''}`}
        data-header
        style={
          isScrolled
            ? {
                backgroundColor:
                  theme === 'dark' ? 'rgba(13, 13, 13, 0.85)' : 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom:
                  theme === 'dark'
                    ? '1px solid rgba(255, 255, 255, 0.08)'
                    : '1px solid rgba(0, 0, 0, 0.06)',
                padding: '14px 0',
                transition: 'background-color 0.3s ease, padding 0.3s ease, border-color 0.3s ease',
              }
            : {
                backgroundColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
                padding: '20px 0',
                transition: 'background-color 0.3s ease, padding 0.3s ease, border-color 0.3s ease',
              }
        }
      >
        <div className="container">
          <div className="ra-data-spaces data-spaces">
            <Link
              to={copy.linkundefined}
              className="ra-logo logo"
              aria-label={copy.textRehanAyazHomepage}
              onClick={() => handleNavClick('/')}
            >
              <span className="ra-logo-black logo-black">{profile.brandFirstName + ' '}</span>
              <span className="ra-logo-blue logo-blue">{profile.brandLastName}</span>
            </Link>
            <div className="ra-menu-data menu-data">
              <button
                type="button"
                onClick={toggleTheme}
                className="ra-navbar-link navbar-link ra-sidebar-actions sidebar__actions"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                <span className="ra-link-nav link-nav">
                  <i
                    className={`ra-sidebar-link sidebar__link ra-sidebar-theme sidebar__theme ${
                      theme === 'dark' ? 'ri-sun-fill' : 'ri-moon-clear-fill'
                    }`}
                    id="theme-button"
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={openMenu}
                className="ra-menu-bar menu-bar"
                aria-label={copy.textOpenMenu}
              >
                <i className="ri-menu-line" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      <div className={`ra-menu menu ${isMenuOpen ? 'active' : ''}`} id="menu">
        <div className="ra-left-data left-data">
          <div className="ra-logo-design logo-design">
            <Link
              to={copy.linkundefined}
              className="ra-logo logo"
              aria-label={copy.textRehanAyazHomepage}
              onClick={() => handleNavClick('/')}
            >
              <span className="ra-logo-black logo-black">{profile.brandFirstName + ' '}</span>
              <span className="ra-logo-blue logo-blue">{profile.brandLastName}</span>
            </Link>
          </div>
          <nav className="ra-navbar-data navbar-data" role="navigation" aria-label={copy.textPrimaryNavigation}>
            <ul>
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`ra-data-name data-name ${isItemActive(item.path) ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.path)}
                  >
                    {item.title}
                  </Link>
                  <span className="ra-menu-number menu-number">{item.num}</span>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ra-bottm-data bottm-data">
            <img src={copy.mediaBottomLeftPng} alt="" />
          </div>
          <button
            type="button"
            onClick={closeMenu}
            className="ra-close-bar close-bar ra-mistel mistel"
            aria-label={copy.textCloseMenu}
          >
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="ra-center-data center-data">
          <div className="ra-data-contact-soft data-contact-soft">
            <div className="ra-data-vector-top data-vector-top">
              <img src={copy.mediaTopLeftPng} alt="" />
            </div>
            <div className="ra-data-vector-bottom data-vector-bottom">
              <img src={copy.mediaBottomTdPng} alt="" />
            </div>
            <div className="ra-mens-data mens-data">
              <img src={copy.mediaRehanAyaz} alt={copy.textRehanAyaz} />
            </div>
            <div className="ra-data-vector-right data-vector-right">
              <img src={copy.mediaTopRightPng} alt="" />
            </div>
            <div className="ra-data-vector-right-data data-vector-right-data">
              <img src={copy.mediaBottomDtPng} alt="" />
            </div>
          </div>
        </div>

        <div className="ra-right-data right-data">
          <button
            type="button"
            onClick={closeMenu}
            className="ra-close-bar close-bar"
            aria-label={copy.textCloseMenu}
          >
            <i className="ri-close-line" />
          </button>
          <div className="ra-data-contact data-contact">
            <p className="ra-project-mind project-mind">{copy.textIfYouHaveAnyProjectIn}</p>
            <p className="ra-description-data description-data">
              {copy.textHaveAProjectInMindLet}
            </p>
            <a href={('mailto:' + profile.email)} className="ra-link-data link-data">
              {(profile.email)}
            </a>
            <a href={('tel:' + profile.phone.replace(/[^+\d]/g, ''))} className="ra-link-data link-data mt-3">
              {(profile.phone)}
            </a>
            <div className="ra-social-data social-data">
              <p className="ra-data-wich data-wich">{copy.textFollowMe}</p>
              <div className="ra-social-media social-media">
                <a
                  href={(profile.social.facebook)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.textFacebook}
                >
                  <i className="ri-facebook-fill" />
                </a>
                <a
                  href={(profile.social.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.textLinkedin}
                >
                  <i className="ri-linkedin-fill" />
                </a>
                <a
                  href={(profile.whatsappUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.textWhatsapp}
                >
                  <i className="ri-whatsapp-line" />
                </a>
                <a
                  href={(profile.social.google)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={copy.textGoogleBusinessProfile}
                >
                  <i className="ri-google-fill" />
                </a>
              </div>
            </div>
          </div>
          <div className="ra-dot-right dot-right">
            <img src={copy.mediaBottomRightPng} alt="" />
          </div>
        </div>
      </div>
    </>
  );
}
