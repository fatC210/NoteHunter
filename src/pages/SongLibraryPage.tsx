import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { deleteSong, listSongs, renameSong } from '../db/songDB';
import { useUiStore } from '../stores/useUiStore';
import type { SongRecord } from '../types';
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
  const [editingId, setEditingId] = useState<string>();
  const [draftName, setDraftName] = useState('');

  const startPlay = (songId: string) => {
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
    const nextAudioUrls = Object.fromEntries(
      songs.map((song) => [song.id, URL.createObjectURL(song.audioBlob)]),
    );
    setAudioUrls(nextAudioUrls);

    return () => {
      Object.values(nextAudioUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [songs]);

  const filtered = useMemo(
    () =>
      songs.filter((song) => {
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
    [i18n.resolvedLanguage, query, songs, t],
  );

  return (
    <section className={styles.pageSection}>
      <div className={`${styles.pageHeader} ${styles.libraryHeader}`}>
        <h2 className={styles.libraryTitle}>{t('library.title')}</h2>
        <input
          className={`${styles.searchInput} ${styles.librarySearchInput}`}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('library.search')}
          value={query}
        />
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
                  {t(`style.${song.style}`)} · {t(`mode.${song.mode}`)} · {t(`difficulty.${song.difficulty}`)} · Lv{song.level} · {formatSeconds(song.duration)}
                </p>
              </div>
              <audio controls onClick={(event) => event.stopPropagation()} src={url} />
              <div className={styles.libraryActions}>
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
                <button
                  aria-label={t('common.delete')}
                  className={`${styles.secondaryButton} ${styles.iconButton} ${styles.libraryActionButton} ${styles.dangerIconButton}`}
                  onClick={async (event) => {
                    event.stopPropagation();
                    await deleteSong(song.id);
                    pushToast(t('toast.songDeleted'));
                    loadSongs();
                  }}
                  title={t('common.delete')}
                  type="button"
                >
                  <DeleteIcon />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
