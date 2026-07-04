export interface Episode {
  id: string;
  courseId: string;
  moduleId?: string;
  title: string;
  description: string;
  duration: string;
  order: number;
  isLocked: boolean;
  isCompleted: boolean;
  thumbnail: string;
  videoUrl?: string;
  hasSequentialDependency: boolean;
  uploadedFileName?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  episodes: Episode[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EpisodeFilters {
  courseId?: string;
  moduleId?: string;
  search?: string;
  isLocked?: boolean;
  isCompleted?: boolean;
}