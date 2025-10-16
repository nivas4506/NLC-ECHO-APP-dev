import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import styles from '../styles/Navigation.module.css';

// Dynamically import 3D components to avoid SSR issues
const Background3D = dynamic(() => import('./3d/Background3D'), { ssr: false });

const Navigation = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check authentication status on component mount
    const authStatus = localStorage.getItem('isAuthenticated');
    const userData = localStorage.getItem('user');

    if (authStatus === 'true' && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    router.push('/');
  };

  const navigationItems = [
    { href: '/', label: 'Home', icon: '🏠' },
    { href: '/library', label: 'Library', icon: '📚' },
    { href: '/learning', label: 'Learning', icon: '🎓' },
    { href: '/music', label: 'Music', icon: '🎵' },
    { href: '/profile', label: 'Profile', icon: '👤' },
    { href: '/ai-assistant', label: 'AI Assistant', icon: '🤖' },
  ];

  return (
    <>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.navContainer}>
            {/* Logo Section */}
            <div className={styles.logoSection}>
              <Link href="/" className={styles.logo}>
                <h1>NLC ECHO</h1>
                <div className={styles.logoGlow}></div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className={styles.desktopNav}>
              <div className={styles.navLinks}>
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.navLink} ${router.pathname === item.href ? styles.active : ''}`}
                  >
                    <span className={styles.navIcon}>{item.icon}</span>
                    <span className={styles.navLabel}>{item.label}</span>
                    {router.pathname === item.href && <div className={styles.activeIndicator}></div>}
                  </Link>
                ))}
              </div>

              {/* User Section */}
              <div className={styles.userSection}>
                {isAuthenticated ? (
                  <>
                    <div className={styles.userGreeting}>
                      <span className={styles.greetingIcon}>👋</span>
                      <span>Welcome, {user?.name}!</span>
                    </div>
                    <button onClick={handleLogout} className={styles.logoutButton}>
                      <span className={styles.logoutIcon}>🚪</span>
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <Link href="/login" className={styles.loginButton}>
                    <span className={styles.loginIcon}>🔑</span>
                    <span>Login</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className={styles.mobileMenuButton}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.active : ''}`}></div>
              <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.active : ''}`}></div>
              <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.active : ''}`}></div>
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Menu */}
        <div className={`${styles.mobileNav} ${isMobileMenuOpen ? styles.mobileNavOpen : ''}`}>
          <div className={styles.mobileNavContent}>
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.mobileNavLink} ${router.pathname === item.href ? styles.mobileActive : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
                {router.pathname === item.href && <div className={styles.mobileActiveIndicator}></div>}
              </Link>
            ))}

            <div className={styles.mobileUserSection}>
              {isAuthenticated ? (
                <>
                  <div className={styles.mobileUserGreeting}>
                    <span className={styles.greetingIcon}>👋</span>
                    <span>{user?.name}</span>
                  </div>
                  <button onClick={handleLogout} className={styles.mobileLogoutButton}>
                    <span className={styles.logoutIcon}>🚪</span>
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link href="/login" className={styles.mobileLoginButton} onClick={() => setIsMobileMenuOpen(false)}>
                  <span className={styles.loginIcon}>🔑</span>
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Background Effects */}
      <div className={styles.navBackground}>
        <div className={styles.navGlow1}></div>
        <div className={styles.navGlow2}></div>
        <div className={styles.navParticles}></div>
      </div>

      {/* 3D Background Enhancement */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100px',
        zIndex: -1,
        opacity: 0.3,
        pointerEvents: 'none'
      }}>
        {typeof window !== 'undefined' && (
          <Background3D variant="default" />
        )}
      </div>
    </>
  );
};

export default Navigation;