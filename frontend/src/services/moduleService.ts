import { Module, Episode } from '../types/episode';

// Temporary storage until backend is implemented
const STORAGE_KEY = 'lms_modules_temp';

// Helper functions for temporary storage
const getStoredModules = (): Module[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading from storage:', error);
    return [];
  }
};

const saveModules = (modules: Module[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
};

// Extend window interface for Wails
declare global {
  interface Window {
    go: {
      main: {
        App: {
          GetModules?: (filter: ModuleFilter) => Promise<Module[]>;
          GetModulesByCourse?: (courseId: string) => Promise<Module[]>;
          GetModuleByID?: (id: string) => Promise<Module>;
          CreateModule?: (module: ModuleCreateRequest) => Promise<Module>;
          UpdateModule?: (id: string, updateData: ModuleUpdateRequest) => Promise<void>;
          DeleteModule?: (id: string) => Promise<void>;
          CreateEpisode?: (episode: EpisodeCreateRequest) => Promise<Episode>;
          UpdateEpisode?: (id: string, updateData: EpisodeUpdateRequest) => Promise<void>;
          DeleteEpisode?: (id: string) => Promise<void>;
        };
      };
    };
  }
}

// Check if backend functions are available
const hasBackendSupport = () => {
  return !!(window.go && window.go.main && window.go.main.App && 
         typeof window.go.main.App.GetModules === 'function');
};

const backendFunctions = hasBackendSupport() ? window.go.main.App : {};

export interface ModuleFilter {
  courseId?: string;
  search?: string;
  order_by?: string;
  order?: string;
}

export interface ModuleCreateRequest {
  courseId: string;
  title: string;
  description: string;
  order: number;
}

export interface ModuleUpdateRequest {
  title?: string;
  description?: string;
  order?: number;
}

export interface EpisodeCreateRequest {
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  duration: string;
  order: number;
  isLocked: boolean;
  thumbnail: string;
  videoUrl?: string;
  hasSequentialDependency: boolean;
}

export interface EpisodeUpdateRequest {
  title?: string;
  description?: string;
  duration?: string;
  order?: number;
  isLocked?: boolean;
  thumbnail?: string;
  videoUrl?: string;
  hasSequentialDependency?: boolean;
}

class ModuleService {
  async getModules(filter: ModuleFilter = {}): Promise<Module[]> {
    try {
      if (hasBackendSupport() && backendFunctions.GetModules) {
        const result = await backendFunctions.GetModules(filter);
        return result;
      } else {
        // Fallback to local storage
        console.warn('Backend not available, using local storage');
        let modules = getStoredModules();
        
        // Apply filters
        if (filter.courseId) {
          modules = modules.filter(m => m.courseId === filter.courseId);
        }
        if (filter.search) {
          const searchLower = filter.search.toLowerCase();
          modules = modules.filter(m => 
            m.title.toLowerCase().includes(searchLower) ||
            m.description.toLowerCase().includes(searchLower)
          );
        }
        
        return modules;
      }
    } catch (error) {
      console.error('Error fetching modules:', error);
      throw error;
    }
  }

  async getModulesByCourse(courseId: string): Promise<Module[]> {
    try {
      if (hasBackendSupport() && backendFunctions.GetModulesByCourse) {
        const modules = await backendFunctions.GetModulesByCourse(courseId);
        return modules;
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        return modules.filter(m => m.courseId === courseId);
      }
    } catch (error) {
      console.error('Error fetching modules by course:', error);
      throw error;
    }
  }

  async getModuleById(id: string): Promise<Module> {
    try {
      if (hasBackendSupport() && backendFunctions.GetModuleByID) {
        const module = await backendFunctions.GetModuleByID(id);
        return module;
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        const module = modules.find(m => m.id === id);
        if (!module) {
          throw new Error('Module not found');
        }
        return module;
      }
    } catch (error) {
      console.error('Error fetching module:', error);
      throw error;
    }
  }

  async createModule(module: ModuleCreateRequest): Promise<Module> {
    try {
      if (hasBackendSupport() && backendFunctions.CreateModule) {
        const newModule = await backendFunctions.CreateModule(module);
        return newModule;
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        const newModule: Module = {
          ...module,
          id: Date.now().toString(),
          episodes: [],
          createdAt: new Date(),
          updatedAt: new Date()
        };
        modules.push(newModule);
        saveModules(modules);
        return newModule;
      }
    } catch (error) {
      console.error('Error creating module:', error);
      throw error;
    }
  }

  async updateModule(id: string, updateData: ModuleUpdateRequest): Promise<void> {
    try {
      if (hasBackendSupport() && backendFunctions.UpdateModule) {
        await backendFunctions.UpdateModule(id, updateData);
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        const index = modules.findIndex(m => m.id === id);
        if (index === -1) {
          throw new Error('Module not found');
        }
        modules[index] = {
          ...modules[index],
          ...updateData,
          updatedAt: new Date()
        };
        saveModules(modules);
      }
    } catch (error) {
      console.error('Error updating module:', error);
      throw error;
    }
  }

  async deleteModule(id: string): Promise<void> {
    try {
      if (hasBackendSupport() && backendFunctions.DeleteModule) {
        await backendFunctions.DeleteModule(id);
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        const filteredModules = modules.filter(m => m.id !== id);
        saveModules(filteredModules);
      }
    } catch (error) {
      console.error('Error deleting module:', error);
      throw error;
    }
  }

  async createEpisode(episode: EpisodeCreateRequest): Promise<Episode> {
    try {
      if (hasBackendSupport() && backendFunctions.CreateEpisode) {
        const newEpisode = await backendFunctions.CreateEpisode(episode);
        return newEpisode;
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        const moduleIndex = modules.findIndex(m => m.id === episode.moduleId);
        if (moduleIndex === -1) {
          throw new Error('Module not found');
        }
        
        const newEpisode: Episode = {
          id: Date.now().toString(),
          courseId: episode.courseId,
          moduleId: episode.moduleId,
          title: episode.title,
          description: episode.description,
          duration: episode.duration,
          order: episode.order,
          isLocked: episode.isLocked,
          isCompleted: false,
          thumbnail: episode.thumbnail,
          videoUrl: episode.videoUrl,
          hasSequentialDependency: episode.hasSequentialDependency,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        console.log('Creating episode with videoUrl:', newEpisode.videoUrl);
        
        modules[moduleIndex].episodes.push(newEpisode);
        saveModules(modules);
        return newEpisode;
      }
    } catch (error) {
      console.error('Error creating episode:', error);
      throw error;
    }
  }

  async updateEpisode(id: string, updateData: EpisodeUpdateRequest): Promise<Episode> {
    try {
      if (hasBackendSupport() && backendFunctions.UpdateEpisode) {
        await backendFunctions.UpdateEpisode(id, updateData);
        // Since UpdateEpisode returns void, we need to return the updated episode
        // First, find the current episode to get its courseId
        const modules = getStoredModules();
        let currentEpisode: Episode | null = null;
        
        for (const module of modules) {
          const episode = module.episodes.find(ep => ep.id === id);
          if (episode) {
            currentEpisode = episode;
            break;
          }
        }
        
        if (!currentEpisode) {
          throw new Error('Episode not found');
        }
        
        // Return the merged episode data
        return {
          ...currentEpisode,
          ...updateData,
          updatedAt: new Date()
        };
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        let updatedEpisode: Episode | null = null;
        
        for (const module of modules) {
          const episodeIndex = module.episodes.findIndex(ep => ep.id === id);
          if (episodeIndex !== -1) {
            module.episodes[episodeIndex] = {
              ...module.episodes[episodeIndex],
              ...updateData,
              updatedAt: new Date()
            };
            updatedEpisode = module.episodes[episodeIndex];
            break;
          }
        }
        
        if (!updatedEpisode) {
          throw new Error('Episode not found');
        }
        
        saveModules(modules);
        return updatedEpisode;
      }
    } catch (error) {
      console.error('Error updating episode:', error);
      throw error;
    }
  }

  async deleteEpisode(id: string): Promise<void> {
    try {
      if (hasBackendSupport() && backendFunctions.DeleteEpisode) {
        await backendFunctions.DeleteEpisode(id);
      } else {
        // Fallback to local storage
        const modules = getStoredModules();
        
        for (const module of modules) {
          const episodeIndex = module.episodes.findIndex(ep => ep.id === id);
          if (episodeIndex !== -1) {
            module.episodes.splice(episodeIndex, 1);
            break;
          }
        }
        
        saveModules(modules);
      }
    } catch (error) {
      console.error('Error deleting episode:', error);
      throw error;
    }
  }
}

export default new ModuleService();