import { useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useBootstrap } from './hooks/useBootstrap';
import { useSettingsStore } from './stores/useSettingsStore';
import { useUiStore } from './stores/useUiStore';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ToastViewport } from './components/ToastViewport';
import { GamePage } from './pages/GamePage';
import { HelpPage } from './pages/HelpPage';
import { LevelSelectPage } from './pages/LevelSelectPage';
import { MenuPage } from './pages/MenuPage';
import { ResultPage } from './pages/ResultPage';
import { SettingsPage } from './pages/SettingsPage';
import { SongLibraryPage } from './pages/SongLibraryPage';
import styles from './styles/App.module.css';

function AppShell() {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const appName = t('app.title');
  const theme = useSettingsStore((state) => state.theme);
  const language = useSettingsStore((state) => state.language);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const loadingState = useUiStore((state) => state.loadingState);
  const { ready, error } = useBootstrap();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    void i18n.changeLanguage(language);
  }, [i18n, language]);

  if (!ready) {
    return <LoadingOverlay label={error ?? 'Bootstrapping built-in songs...'} fullscreen />;
  }

  const isGameRoute = location.pathname.startsWith('/play/');
  const isHomeRoute = location.pathname === '/';
  const isResultRoute = location.pathname === '/result';
  const isSettingsRoute = location.pathname === '/settings';
  const showHeader = !isGameRoute;
  const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim();

  return (
    <div
      className={`${styles.app} ${isGameRoute ? styles.appGame : ''} ${isHomeRoute ? styles.appHome : ''} ${isResultRoute ? styles.appResult : ''} ${isSettingsRoute ? styles.appSettings : ''}`.trim()}
    >
      <div className={styles.chromeGlow} />
      {showHeader ? (
        <header className={styles.header}>
          <div>
            <NavLink className={styles.logo} to="/">
              <img alt="" aria-hidden="true" className={styles.brandMark} src="/logo-notehunter.svg" />
              <span className={styles.logoCopy}>
                <span className={styles.logoTitle}>{appName}</span>
                <span className={styles.slogan}>{t('app.slogan')}</span>
              </span>
            </NavLink>
          </div>
          <nav className={styles.nav}>
            <NavLink className={getNavLinkClassName} to="/">
              {t('common.home')}
            </NavLink>
            <NavLink className={getNavLinkClassName} to="/library">
              {t('common.library')}
            </NavLink>
            <NavLink className={getNavLinkClassName} to="/settings">
              {t('common.settings')}
            </NavLink>
          </nav>
          <div className={styles.toolbar}>
            <div className={styles.switchGroup}>
              <button
                className={theme === 'dark-neon' ? styles.switchActive : styles.switchButton}
                onClick={() => setTheme('dark-neon')}
                type="button"
              >
                {t('common.dark')}
              </button>
              <button
                className={theme === 'violet-dawn' ? styles.switchActive : styles.switchButton}
                onClick={() => setTheme('violet-dawn')}
                type="button"
              >
                {t('common.light')}
              </button>
            </div>
            <div className={styles.switchGroup}>
              <button
                className={language === 'zh-CN' ? styles.switchActive : styles.switchButton}
                onClick={() => setLanguage('zh-CN')}
                type="button"
              >
                中文
              </button>
              <button
                className={language === 'en-US' ? styles.switchActive : styles.switchButton}
                onClick={() => setLanguage('en-US')}
                type="button"
              >
                EN
              </button>
            </div>
          </div>
        </header>
      ) : null}
      <main
        className={`${styles.main} ${showHeader ? styles.mainWithHeader : ''} ${isResultRoute ? styles.resultMain : ''} ${isGameRoute ? styles.gameMain : ''} ${isHomeRoute ? styles.homeMain : ''} ${isSettingsRoute ? styles.settingsMain : ''}`.trim()}
      >
        <Routes>
          <Route element={<MenuPage />} path="/" />
          <Route element={<LevelSelectPage />} path="/levels" />
          <Route element={<Navigate replace to="/levels" />} path="/levels/:mode" />
          <Route element={<GamePage />} path="/play/:songId" />
          <Route element={<ResultPage />} path="/result" />
          <Route element={<SongLibraryPage />} path="/library" />
          <Route element={<SettingsPage />} path="/settings" />
          <Route element={<HelpPage />} path="/help" />
        </Routes>
      </main>
      {loadingState ? <LoadingOverlay fullscreen={loadingState.fullscreen} label={loadingState.message} /> : null}
      <ToastViewport />
    </div>
  );
}

export default AppShell;
