import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Photo } from './photos';

/**
 * The one slideshow being made. Held in memory only for now; saving to the device
 * (IndexedDB) comes later, and the UI says so. Later steps add durations and audio here.
 */
export interface Project {
  photos: Photo[];
}

interface ProjectApi {
  project: Project | null;
  /** Starts an empty project, or keeps the existing one. Never discards work. */
  createProject: () => void;
  setPhotos: (photos: Photo[]) => void;
}

const ProjectContext = createContext<ProjectApi | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<Project | null>(null);

  const createProject = useCallback(() => setProject((p) => p ?? { photos: [] }), []);
  const setPhotos = useCallback((photos: Photo[]) => setProject((p) => (p ? { ...p, photos } : p)), []);

  const api = useMemo(() => ({ project, createProject, setPhotos }), [project, createProject, setPhotos]);
  return <ProjectContext.Provider value={api}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectApi {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used inside <ProjectProvider>');
  return ctx;
}
