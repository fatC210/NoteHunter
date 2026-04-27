import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTIES } from '../constants';
import { deleteSong, listSongs, renameSong } from '../db/songDB';
import { useUiStore } from '../stores/useUiStore';
import type { Difficulty, SongRecord } from '../types';
import { formatSeconds } from '../utils/helpers';
import styles from '../styles/App.module.css';

function EditIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path
        d="m4 20 4.2-.9L18 9.3a1.7 1.7 0 0 0 0-2.4l-.9-.9a1.7 1.7 0 0 0-2.4 0L5 15.8 4 20Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path d="m13.5 7.5 3 3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M12 4.5v10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      <path
        d="m8.5 11.5 3.5 3.8 3.5-3.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path d="M5 19h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
      <path d="M8 6.2c0-1 1.1-1.6 1.9-1.1l8 5.3a1.3 1.3 0 0 1 0 2.2l-8 5.3A1.3 1.3 0 0 1 8 16.8V6.2Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
      <path d="M7.5 5.5a1 1 0 0 1 1-1H10a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H8.5a1 1 0 0 1-1-1v-13ZM13 5.5a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H14a1 1 0 0 1-1-1v-13Z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="5.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="m15.2 15.2 3.8 3.8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M5.5 7h13" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      <path
        d="M9 7V5.8c0-.7.5-1.3 1.3-1.3h3.4c.8 0 1.3.6 1.3 1.3V7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <path
        d="M8 7.5V18c0 .8.6 1.5 1.4 1.5h5.2c.8 0 1.4-.7 1.4-1.5V7.5"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path d="M10.5 10.5v5.5M13.5 10.5v5.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

export function SongLibraryPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const [songs, setSongs] = useState<SongRecord[]>([]);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [editingId, setEditingId] = useState<string>();
  const [draftName, setDraftName] = useState('');
  const [previewingId, setPreviewingId] = useState<string>();
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const allDifficultyLabel = i18n.resolvedLanguage === 'zh-CN' ? '\u5168\u90e8\u96be\u5ea6' : 'All difficulties';
  const filterDifficultyLabel = i18n.resolvedLanguage === 'zh-CN' ? '\u6309\u96be\u5ea6\u7b5b\u9009' : 'Filter by difficulty';

  const startPlay = (songId: string) => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
      setPreviewingId(undefined);
    }
    navigate(`/play/${songId}`);
  };

  const loadSongs = () => {
    listSongs().then((items) =>
      setSongs(items.sort((a, b) => b.createdAt - a.createdAt)),
    );
  };

  useEffect(() => {
    loadSongs();
  }, []);

  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
      setPreviewingId(undefined);
    }

    const nextAudioUrls = Object.fromEntries(
      songs.map((song) => [song.id, URL.createObjectURL(song.audioBlob)]),
    );
    setAudioUrls(nextAudioUrls);

    return () => {
      Object.values(nextAudioUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [songs]);

  useEffect(
    () => () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.currentTime = 0;
        previewAudioRef.current = null;
      }
    },
    [],
  );

  const togglePreview = async (songId: string, url?: string) => {
    if (!url) {
      return;
    }

    const currentAudio = previewAudioRef.current;
    if (currentAudio && previewingId === songId) {
      if (currentAudio.paused) {
        await currentAudio.play();
        setPreviewingId(songId);
        return;
      }

      currentAudio.pause();
      setPreviewingId(undefined);
      return;
    }

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    const nextAudio = new Audio(url);
    nextAudio.preload = 'auto';
    nextAudio.onended = () => {
      if (previewAudioRef.current === nextAudio) {
        previewAudioRef.current = null;
        setPreviewingId(undefined);
      }
    };

    previewAudioRef.current = nextAudio;

    try {
      await nextAudio.play();
      setPreviewingId(songId);
    } catch {
      if (previewAudioRef.current === nextAudio) {
        previewAudioRef.current = null;
      }
      setPreviewingId(undefined);
    }
  };

  const filtered = useMemo(
    () =>
      songs.filter((song) => {
        if (difficultyFilter !== 'all' && song.difficulty !== difficultyFilter) {
          return false;
        }

        const needle = query.trim().toLowerCase();
        if (!needle) {
          return true;
        }
        const translatedStyle = t(`style.${song.style}`).toLowerCase();
        const translatedMode = t(`mode.${song.mode}`).toLowerCase();
        const translatedDifficulty = t(`difficulty.${song.difficulty}`).toLowerCase();
        return (
          song.name.toLowerCase().includes(needle) ||
          song.style.toLowerCase().includes(needle) ||
          song.mode.toLowerCase().includes(needle) ||
          song.difficulty.toLowerCase().includes(needle) ||
          translatedStyle.includes(needle) ||
          translatedMode.includes(needle) ||
          translatedDifficulty.includes(needle)
        );
      }),
    [difficultyFilter, i18n.resolvedLanguage, query, songs, t],
  );

  return (
    <section className={styles.pageSection}>
      <div className={`${styles.pageHeader} ${styles.libraryHeader}`}>
        <div className={styles.libraryTitleGroup}>
          <h2 className={styles.libraryTitle}>{t('library.title')}</h2>
          <div className={styles.librarySearchDock}>
            <button
              aria-label={t('library.search')}
              className={`${styles.secondaryButton} ${styles.iconButton} ${styles.librarySearchButton}`}
              onClick={() => searchInputRef.current?.focus()}
              title={t('library.search')}
              type="button"
            >
              <SearchIcon />
            </button>
            <input
              ref={searchInputRef}
              className={`${styles.searchInput} ${styles.librarySearchInput}`}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('library.search')}
              value={query}
            />
          </div>
        </div>
        <div
          aria-label={filterDifficultyLabel}
          className={`${styles.switchGroup} ${styles.libraryFilterGroup}`}
          role="group"
        >
          <button
            className={difficultyFilter === 'all' ? styles.switchActive : styles.switchButton}
            onClick={() => setDifficultyFilter('all')}
            type="button"
          >
            {allDifficultyLabel}
          </button>
          {DIFFICULTIES.map((difficulty) => (
            <button
              className={difficultyFilter === difficulty ? styles.switchActive : styles.switchButton}
              key={difficulty}
              onClick={() => setDifficultyFilter(difficulty)}
              type="button"
            >
              {t(`difficulty.${difficulty}`)}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.libraryList}>
        {filtered.length === 0 ? (
          <div className={styles.panelCard}>{t('library.empty')}</div>
        ) : null}
        {filtered.map((song) => {
          const url = audioUrls[song.id];
          const renameInputSize = Math.min(Math.max(draftName.length || song.name.length, 14), 36);
          return (
            <article
              className={styles.libraryRow}
              key={song.id}
              onClick={() => {
                if (editingId === song.id) {
                  return;
                }
                startPlay(song.id);
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget || editingId === song.id) {
                  return;
                }
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  startPlay(song.id);
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className={styles.libraryInfo}>
                {editingId === song.id ? (
                  <input
                    autoFocus
                    className={styles.inlineInput}
                    onClick={(event) => event.stopPropagation()}
                    size={renameInputSize}
                    onBlur={async () => {
                      await renameSong(song.id, draftName.trim() || song.name);
                      setEditingId(undefined);
                      pushToast(t('toast.songRenamed'));
                      loadSongs();
                    }}
                    onChange={(event) => setDraftName(event.target.value)}
                    value={draftName}
                  />
                ) : (
                  <div className={styles.libraryTitleRow}>
                    <h3 className={styles.librarySongName}>{song.name}</h3>
                    <button
                      aria-label={t('common.rename')}
                      className={`${styles.secondaryButton} ${styles.libraryRenameButton}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        setEditingId(song.id);
                        setDraftName(song.name);
                      }}
                      title={t('common.rename')}
                      type="button"
                    >
                      <EditIcon />
                    </button>
                  </div>
                )}
                <p className={styles.libraryMeta}>
                  {t(`style.${song.style}`)}
                  {' \u00b7 '}
                  {t(`difficulty.${song.difficulty}`)}
                  {' \u00b7 '}
                  Lv{song.level}
                  {' \u00b7 '}
                  {formatSeconds(song.duration)}
                </p>
              </div>
              <div className={styles.libraryActions}>
                <button
                  aria-label={previewingId === song.id ? t('common.pausePreview') : t('common.preview')}
                  aria-pressed={previewingId === song.id}
                  className={`${styles.secondaryButton} ${styles.iconButton} ${styles.libraryActionButton} ${previewingId === song.id ? styles.libraryActionButtonActive : ''}`}
                  onClick={async (event) => {
                    event.stopPropagation();
                    await togglePreview(song.id, url);
                  }}
                  title={previewingId === song.id ? t('common.pausePreview') : t('common.preview')}
                  type="button"
                >
                  {previewingId === song.id ? <PauseIcon /> : <PlayIcon />}
                </button>
                <button
                  aria-label={t('common.download')}
                  className={`${styles.secondaryButton} ${styles.iconButton} ${styles.libraryActionButton}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!url) {
                      return;
                    }
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${song.name}.${song.audioBlob.type.includes('mpeg') ? 'mp3' : 'wav'}`;
                    link.click();
                  }}
                  title={t('common.download')}
                  type="button"
                >
                  <DownloadIcon />
                </button>
                {!(song.isBuiltIn && song.level === 1) ? (
                  <button
                    aria-label={t('common.delete')}
                    className={`${styles.secondaryButton} ${styles.iconButton} ${styles.libraryActionButton} ${styles.dangerIconButton}`}
                    onClick={async (event) => {
                      event.stopPropagation();
                      if (previewingId === song.id && previewAudioRef.current) {
                        previewAudioRef.current.pause();
                        previewAudioRef.current.currentTime = 0;
                        previewAudioRef.current = null;
                        setPreviewingId(undefined);
                      }
                      await deleteSong(song.id);
                      pushToast(t('toast.songDeleted'));
                      loadSongs();
                    }}
                    title={t('common.delete')}
                    type="button"
                  >
                    <DeleteIcon />
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
