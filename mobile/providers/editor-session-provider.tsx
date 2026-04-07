import { createContext, ReactNode, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getPendingPickedVideos, pickVideosFromLibrary } from '@/services/media-picker';
import {
  fetchCollaborationCapabilities,
  prepareEditorProject,
  rebuildEditorProject,
} from '@/services/jianying-collab';
import { CollaborationCapability, EditorProject, ImportedVideoAsset } from '@/types/editor';

type EditorSessionContextValue = {
  capabilities: CollaborationCapability[];
  activeProject: EditorProject | null;
  importedVideos: ImportedVideoAsset[];
  activeVideo: ImportedVideoAsset | null;
  isBootstrapping: boolean;
  isImporting: boolean;
  errorMessage: string | null;
  importVideosAndCreateProject: () => Promise<EditorProject | null>;
  appendVideosToProject: () => Promise<EditorProject | null>;
  selectVideoClip: (videoId: string) => void;
  moveActiveVideoClip: (direction: 'left' | 'right') => void;
  removeVideoClip: (videoId: string) => void;
  adjustActiveVideoTrim: (edge: 'start' | 'end', deltaMs: number) => void;
  setActiveVideoTrimRange: (trimStartMs: number, trimEndMs: number) => void;
  loadDemoProject: () => Promise<EditorProject>;
  clearError: () => void;
};

const EditorSessionContext = createContext<EditorSessionContextValue | null>(null);

type EditorSessionProviderProps = {
  children: ReactNode;
};

/** 统一维护当前编辑会话，避免页面之间通过路由参数传递大型素材对象。 */
export function EditorSessionProvider({ children }: EditorSessionProviderProps) {
  const [capabilities, setCapabilities] = useState<CollaborationCapability[]>([]);
  const [activeProject, setActiveProject] = useState<EditorProject | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ensureCapabilities = useCallback(async () => {
    if (capabilities.length > 0) {
      return capabilities;
    }

    const nextCapabilities = await fetchCollaborationCapabilities();
    startTransition(() => {
      setCapabilities(nextCapabilities);
    });
    return nextCapabilities;
  }, [capabilities]);

  const mergeImportedVideos = useCallback((current: ImportedVideoAsset[], incoming: ImportedVideoAsset[]) => {
    const existing = new Map(current.map((item) => [`${item.fileName}-${item.uri}`, item]));
    for (const item of incoming) {
      existing.set(`${item.fileName}-${item.uri}`, item);
    }
    return Array.from(existing.values());
  }, []);

  const buildProject = useCallback(
    async (videos: ImportedVideoAsset[], preferredActiveVideoId?: string | null) => {
      const currentCapabilities = await ensureCapabilities();
      const project = await prepareEditorProject(videos, currentCapabilities, preferredActiveVideoId);
      startTransition(() => {
        setActiveProject(project);
      });
      return project;
    },
    [ensureCapabilities]
  );

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const [nextCapabilities, pendingVideos] = await Promise.all([
          fetchCollaborationCapabilities(),
          getPendingPickedVideos(),
        ]);

        if (!isMounted) {
          return;
        }

        setCapabilities(nextCapabilities);

        if (pendingVideos.length) {
          const pendingProject = await prepareEditorProject(pendingVideos, nextCapabilities);
          if (!isMounted) {
            return;
          }
          setActiveProject(pendingProject);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error instanceof Error ? error.message : '初始化创作会话失败。');
        }
      } finally {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  const importVideosAndCreateProject = useCallback(async () => {
    setIsImporting(true);
    setErrorMessage(null);

    try {
      const videos = await pickVideosFromLibrary();
      if (!videos.length) {
        return null;
      }

      return await buildProject(videos);
    } catch (error) {
      const message = error instanceof Error ? error.message : '导入素材失败，请稍后再试。';
      setErrorMessage(message);
      throw error;
    } finally {
      setIsImporting(false);
    }
  }, [buildProject]);

  const appendVideosToProject = useCallback(async () => {
    setIsImporting(true);
    setErrorMessage(null);

    try {
      const videos = await pickVideosFromLibrary();
      if (!videos.length) {
        return null;
      }

      const mergedVideos = mergeImportedVideos(activeProject?.importedVideos ?? [], videos);
      return await buildProject(mergedVideos, activeProject?.activeVideoId ?? mergedVideos[0]?.id ?? null);
    } catch (error) {
      const message = error instanceof Error ? error.message : '追加素材失败，请稍后再试。';
      setErrorMessage(message);
      throw error;
    } finally {
      setIsImporting(false);
    }
  }, [activeProject, buildProject, mergeImportedVideos]);

  const selectVideoClip = useCallback((videoId: string) => {
    setActiveProject((current) => {
      if (!current || !current.importedVideos.some((item) => item.id === videoId)) {
        return current;
      }

      return {
        ...current,
        activeVideoId: videoId,
      };
    });
  }, []);

  const moveActiveVideoClip = useCallback((direction: 'left' | 'right') => {
    setActiveProject((current) => {
      if (!current || !current.activeVideoId || current.importedVideos.length < 2) {
        return current;
      }

      const currentIndex = current.importedVideos.findIndex((item) => item.id === current.activeVideoId);
      if (currentIndex < 0) {
        return current;
      }

      const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= current.importedVideos.length) {
        return current;
      }

      const nextVideos = [...current.importedVideos];
      const [movingItem] = nextVideos.splice(currentIndex, 1);
      nextVideos.splice(targetIndex, 0, movingItem);
      return rebuildEditorProject(current, nextVideos, movingItem.id);
    });
  }, []);

  const removeVideoClip = useCallback((videoId: string) => {
    setActiveProject((current) => {
      if (!current || !current.importedVideos.some((item) => item.id === videoId)) {
        return current;
      }

      const nextVideos = current.importedVideos.filter((item) => item.id !== videoId);
      const nextActiveVideoId =
        current.activeVideoId === videoId ? nextVideos[0]?.id ?? null : current.activeVideoId;

      return rebuildEditorProject(current, nextVideos, nextActiveVideoId);
    });
  }, []);

  const adjustActiveVideoTrim = useCallback((edge: 'start' | 'end', deltaMs: number) => {
    setActiveProject((current) => {
      if (!current || !current.activeVideoId) {
        return current;
      }

      const nextVideos = current.importedVideos.map((item) => {
        if (item.id !== current.activeVideoId) {
          return item;
        }

        const durationMs = item.durationMs ?? 0;
        const currentEnd = item.trimEndMs ?? item.durationMs ?? 0;

        if (edge === 'start') {
          const nextStart = Math.max(0, Math.min(item.trimStartMs + deltaMs, Math.max(0, currentEnd - 1_000)));
          return {
            ...item,
            trimStartMs: nextStart,
          };
        }

        const nextEnd = Math.min(durationMs, Math.max(item.trimStartMs + 1_000, currentEnd + deltaMs));
        return {
          ...item,
          trimEndMs: durationMs ? nextEnd : item.trimEndMs,
        };
      });

      return rebuildEditorProject(current, nextVideos, current.activeVideoId);
    });
  }, []);

  const setActiveVideoTrimRange = useCallback((trimStartMs: number, trimEndMs: number) => {
    setActiveProject((current) => {
      if (!current || !current.activeVideoId) {
        return current;
      }

      const nextVideos = current.importedVideos.map((item) => {
        if (item.id !== current.activeVideoId) {
          return item;
        }

        const durationMs = item.durationMs ?? 0;
        const safeStart = Math.max(0, Math.min(trimStartMs, Math.max(0, trimEndMs - 1_000)));
        const safeEnd = durationMs
          ? Math.min(durationMs, Math.max(safeStart + 1_000, trimEndMs))
          : trimEndMs;

        return {
          ...item,
          trimStartMs: safeStart,
          trimEndMs: durationMs ? safeEnd : item.trimEndMs,
        };
      });

      return rebuildEditorProject(current, nextVideos, current.activeVideoId);
    });
  }, []);

  const loadDemoProject = useCallback(async () => {
    setErrorMessage(null);
    return await buildProject([]);
  }, [buildProject]);

  const importedVideos = activeProject?.importedVideos ?? [];
  const activeVideo = importedVideos.find((item) => item.id === activeProject?.activeVideoId) ?? null;

  const value = useMemo(
    () => ({
      capabilities,
      activeProject,
      importedVideos,
      activeVideo,
      isBootstrapping,
      isImporting,
      errorMessage,
      importVideosAndCreateProject,
      appendVideosToProject,
      selectVideoClip,
      moveActiveVideoClip,
      removeVideoClip,
      adjustActiveVideoTrim,
      setActiveVideoTrimRange,
      loadDemoProject,
      clearError: () => setErrorMessage(null),
    }),
    [
      capabilities,
      activeProject,
      importedVideos,
      activeVideo,
      isBootstrapping,
      isImporting,
      errorMessage,
      importVideosAndCreateProject,
      appendVideosToProject,
      selectVideoClip,
      moveActiveVideoClip,
      removeVideoClip,
      adjustActiveVideoTrim,
      setActiveVideoTrimRange,
      loadDemoProject,
    ]
  );

  return <EditorSessionContext.Provider value={value}>{children}</EditorSessionContext.Provider>;
}

/** 对外提供统一 hook，避免页面直接操作上下文细节。 */
export function useEditorSession() {
  const context = useContext(EditorSessionContext);
  if (!context) {
    throw new Error('useEditorSession 必须在 EditorSessionProvider 内使用。');
  }

  return context;
}
