import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { AudioTrack } from './audio';
import { DEFAULT_DURATION_SEC, clampDuration } from './duration';
import type { Photo } from './photos';
import { listProjectRecords, saveProjectRecord } from './storage';

/**
 * One saved slideshow. Saved to IndexedDB (see storage.ts) so it survives a reload; if that
 * storage is unavailable (private browsing, very old browsers), it falls back to in-memory only
 * for that session, and the Home screen already explains this limitation.
 */
export interface Project {
  id: string;
  createdAt: number;
  updatedAt: number;
  photos: Photo[];
  audioTracks: AudioTrack[];
  /** Applied to newly added photos only; adjusting it never changes existing photos. */
  defaultDurationSec: number;
}

/** A lightweight summary for listing every saved project on the Home screen. */
export interface ProjectSummary {
  id: string;
  createdAt: number;
  updatedAt: number;
  photoCount: number;
}

const ACTIVE_ID_KEY = 'ssm.activeProjectId';

function readActiveId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

function writeActiveId(id: string | null) {
  try {
    if (id) window.localStorage.setItem(ACTIVE_ID_KEY, id);
    else window.localStorage.removeItem(ACTIVE_ID_KEY);
  } catch {
    /* preference just won't persist */
  }
}

let counter = 0;
const nextId = () => `project-${Date.now().toString(36)}-${counter++}`;

interface ProjectApi {
  /** The currently open project, or null if none is open yet (see the Home screen). */
  project: Project | null;
  /** Every saved project, most recently updated first, for the Home screen's list. */
  projects: ProjectSummary[];
  /** True once the initial load from storage has finished (whether or not any project was found). */
  loaded: boolean;
  /** Starts a brand new, empty project and makes it the active one. */
  createProject: () => void;
  /** Makes an already-saved project the active one (e.g. "Continue" on the Home screen). */
  openProject: (id: string) => void;
  setPhotos: (photos: Photo[]) => void;
  /**
   * Accepts either a new array or an updater function (like React's setState). The updater form
   * must be used whenever more than one audio file's metadata can finish decoding around the same
   * moment (see AudioScreen): otherwise two `setAudioTracks(tracks.map(...))` calls built from the
   * same stale `tracks` snapshot can race and silently undo each other's duration update.
   */
  setAudioTracks: (update: AudioTrack[] | ((prev: AudioTrack[]) => AudioTrack[])) => void;
  setDefaultDuration: (seconds: number) => void;
}

const ProjectContext = createContext<ProjectApi | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Restore every saved project once on first mount (e.g. after a page reload), and reopen
  // whichever one was active, so refreshing any screen resumes exactly where you left off.
  useEffect(() => {
    let cancelled = false;
    listProjectRecords<Project>().then((saved) => {
      if (cancelled) return;
      setAllProjects(saved);
      const savedActiveId = readActiveId();
      if (savedActiveId && saved.some((p) => p.id === savedActiveId)) setActiveId(savedActiveId);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const project = allProjects.find((p) => p.id === activeId) ?? null;

  // Save the active project on every change, a little debounced so rapid stepper clicks don't
  // write on every click. Other, inactive projects don't change, so nothing to save for them.
  const saveTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded || !project) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveProjectRecord(project);
    }, 300);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [project, loaded]);

  const createProject = useCallback(() => {
    const now = Date.now();
    const fresh: Project = {
      id: nextId(),
      createdAt: now,
      updatedAt: now,
      photos: [],
      audioTracks: [],
      defaultDurationSec: DEFAULT_DURATION_SEC,
    };
    setAllProjects((prev) => [...prev, fresh]);
    setActiveId(fresh.id);
    writeActiveId(fresh.id);
    saveProjectRecord(fresh); // persisted immediately so it shows in the list right away
  }, []);

  const openProject = useCallback((id: string) => {
    setActiveId(id);
    writeActiveId(id);
  }, []);

  const updateActive = useCallback(
    (updater: (p: Project) => Project) => {
      setAllProjects((prev) => prev.map((p) => (p.id === activeId ? { ...updater(p), updatedAt: Date.now() } : p)));
    },
    [activeId],
  );

  const setPhotos = useCallback((photos: Photo[]) => updateActive((p) => ({ ...p, photos })), [updateActive]);
  const setAudioTracks = useCallback(
    (update: AudioTrack[] | ((prev: AudioTrack[]) => AudioTrack[])) =>
      updateActive((p) => ({ ...p, audioTracks: typeof update === 'function' ? update(p.audioTracks) : update })),
    [updateActive],
  );
  const setDefaultDuration = useCallback(
    (seconds: number) => updateActive((p) => ({ ...p, defaultDurationSec: clampDuration(seconds) })),
    [updateActive],
  );

  const projects: ProjectSummary[] = useMemo(
    () =>
      allProjects
        .map((p) => ({ id: p.id, createdAt: p.createdAt, updatedAt: p.updatedAt, photoCount: p.photos.length }))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [allProjects],
  );

  const api = useMemo(
    () => ({
      project,
      projects,
      loaded,
      createProject,
      openProject,
      setPhotos,
      setAudioTracks,
      setDefaultDuration,
    }),
    [project, projects, loaded, createProject, openProject, setPhotos, setAudioTracks, setDefaultDuration],
  );
  return <ProjectContext.Provider value={api}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectApi {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used inside <ProjectProvider>');
  return ctx;
}
