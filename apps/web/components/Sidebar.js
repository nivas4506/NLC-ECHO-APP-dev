import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from '../styles/Sidebar.module.css';

const Sidebar = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check authentication status
    const authStatus = localStorage.getItem('isAuthenticated');
    const userData = localStorage.getItem('user');

    if (authStatus === 'true' && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }

    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setIsCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    router.push('/');
  };

  const navigationItems = [
    { href: '/', label: 'Home', icon: '🏠', description: 'Dashboard' },
    { href: '/library', label: 'Library', icon: '📚', description: 'My collection' },
    { href: '/music', label: 'Music', icon: '🎵', description: 'Player' },
    { href: '/learning', label: 'Learning', icon: '🎓', description: 'Music theory' },
    { href: '/ai-assistant', label: 'AI Assistant', icon: '🤖', description: 'Smart recommendations' },
    { href: '/profile', label: 'Profile', icon: '👤', description: 'User profile' },
    { href: '/settings', label: 'Settings', icon: '⚙️', description: 'App settings' },
  ];

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={styles.mainLayout}>
      {/* Sidebar Overlay for Mobile */}
      {!isCollapsed && isMobile && (
        <div className={styles.overlay} onClick={() => setIsCollapsed(true)} />
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} ${isMobile ? styles.mobile : ''}`}>
        <div className={styles.sidebarContent}>
          {/* Mobile Menu Button - Always Visible */}
          <div className={styles.mobileMenuButton}>
            <button
              onClick={toggleSidebar}
              className={`${styles.hamburgerToggle} ${isMobile ? styles.mobileToggle : styles.desktopToggle}`}
              title="Toggle Sidebar Menu"
            >
              <span className={styles.hamburgerLine}></span>
              <span className={styles.hamburgerLine}></span>
              <span className={styles.hamburgerLine}></span>
            </button>
          </div>

          {/* Logo Section */}
          <div className={styles.logoSection}>
            <Link href="/" className={styles.logo}>
              <div className={styles.logoIcon}>
                {!isCollapsed && <span>NLC</span>}
                <div className={styles.logoEcho}>ECHO</div>
              </div>
              {!isCollapsed && (
                <div className={styles.logoGlow}></div>
              )}
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className={styles.nav}>
            <ul className={styles.navList}>
              {navigationItems.map((item) => (
                <li key={item.href} className={styles.navItem}>
                  <Link
                    href={item.href}
                    className={`${styles.navLink} ${router.pathname === item.href ? styles.active : ''}`}
                    title={isCollapsed ? item.label : ''}
                  >
                    <span className={styles.navIcon}>{item.icon}</span>
                    {!isCollapsed && (
                      <div className={styles.navText}>
                        <span className={styles.navLabel}>{item.label}</span>
                        <span className={styles.navDescription}>{item.description}</span>
                      </div>
                    )}
                    {router.pathname === item.href && (
                      <div className={styles.activeIndicator}></div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Section */}
          <div className={styles.userSection}>
            {isAuthenticated ? (
              <div className={styles.userProfile}>
                <div className={styles.userAvatar}>
                  <span>{user?.name?.charAt(0) || 'U'}</span>
                </div>
                {!isCollapsed && (
                  <div className={styles.userInfo}>
                    <span className={styles.userName}>{user?.name || 'User'}</span>
                    <span className={styles.userEmail}>{user?.email || 'user@example.com'}</span>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className={styles.logoutButton}
                  title={isCollapsed ? 'Logout' : ''}
                >
                  <span className={styles.logoutIcon}>🚪</span>
                  {!isCollapsed && <span>Logout</span>}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className={styles.loginButton}
                title={isCollapsed ? 'Login' : ''}
              >
                <span className={styles.loginIcon}>🔑</span>
                {!isCollapsed && <span>Login</span>}
              </Link>
            )}
          </div>

          {/* Sidebar Controls */}
          <div className={styles.sidebarControls}>
            <button
              onClick={toggleSidebar}
              className={`${styles.collapseButton} ${isMobile ? styles.hamburgerButton : ''}`}
              title={isCollapsed ? 'Expand' : 'Collapse'}
            >
              <span className={`${styles.collapseIcon} ${isCollapsed ? styles.collapsed : ''} ${isMobile ? styles.hamburgerIcon : ''}`}>
                {isMobile ? (isCollapsed ? '→' : '☰') : (isCollapsed ? '→' : '←')}
              </span>
            </button>
          </div>
        </div>

        {/* Sidebar Background Effects */}
        <div className={styles.sidebarBackground}>
          <div className={styles.sidebarGlow1}></div>
          <div className={styles.sidebarGlow2}></div>
          <div className={styles.sidebarParticles}></div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`${styles.mainContent} ${!isCollapsed ? styles.sidebarPushed : styles.sidebarCollapsed} ${isMobile && !isCollapsed ? styles.mobile : ''}`}>
        {/* Content will be rendered here by parent components */}
      </main>
    </div>
  );
};

export default Sidebar;