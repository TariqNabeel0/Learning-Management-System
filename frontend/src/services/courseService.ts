// @ts-ignore
const { GetCourses, GetCourseByID, CreateCourse, UpdateCourse, DeleteCourse, GetFeaturedCourses, UploadCourseImage } = window.go.main.App;

export interface Course {
  id?: string;
  title: string;
  slug?: string;
  description: string;
  thumbnailUrl: string;
  category: string;
  categoryColor?: string;
  instructor: string;
  instructorAvatar?: string;
  price: number;
  originalPrice: number;
  duration: string;
  lessons: number;
  students?: number;
  rating?: number;
  reviews?: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  languages: string[];
  status: 'published' | 'draft' | 'archived';
  featured: boolean;
  completionRate?: number;
  tags: string[];
  courseType: 'live' | 'recorded';
  created_at?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface CourseFilter {
  status?: string;
  search?: string;
  category?: string;
  level?: string;
  languages?: string[];
  featured?: boolean;
  order_by?: string;
  order?: string;
  page?: number;
  page_size?: number;
}

export interface CourseCreateRequest {
  title: string;
  description: string;
  thumbnailUrl: string;
  category: string;
  instructor: string;
  price: number;
  originalPrice: number;
  duration: string;
  lessons: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  languages: string[];
  status: 'published' | 'draft' | 'archived';
  featured: boolean;
  tags: string[];
  courseType: 'live' | 'recorded';
}

export interface CourseUpdateRequest {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  category?: string;
  instructor?: string;
  price?: number;
  originalPrice?: number;
  duration?: string;
  lessons?: number;
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  languages?: string[];
  status?: 'published' | 'draft' | 'archived';
  featured?: boolean;
  tags?: string[];
  courseType?: 'live' | 'recorded';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

class CourseService {
  async getCourses(filter: CourseFilter = {}): Promise<PaginatedResponse<Course>> {
    try {
      const result = await GetCourses(filter);
      return result;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }

  async getCourseById(id: string): Promise<Course> {
    try {
      const course = await GetCourseByID(id);
      return course;
    } catch (error) {
      console.error('Error fetching course:', error);
      throw error;
    }
  }

  async createCourse(course: CourseCreateRequest): Promise<Course> {
    try {
      const newCourse = await CreateCourse(course);
      return newCourse;
    } catch (error) {
      console.error('Error creating course:', error);
      throw error;
    }
  }

  async updateCourse(id: string, updateData: CourseUpdateRequest): Promise<void> {
    try {
      await UpdateCourse(id, updateData);
    } catch (error) {
      console.error('Error updating course:', error);
      throw error;
    }
  }

  async deleteCourse(id: string): Promise<void> {
    try {
      await DeleteCourse(id);
    } catch (error) {
      console.error('Error deleting course:', error);
      throw error;
    }
  }

  async getFeaturedCourses(limit: number = 6): Promise<Course[]> {
    try {
      const courses = await GetFeaturedCourses(limit);
      return courses;
    } catch (error) {
      console.error('Error fetching featured courses:', error);
      throw error;
    }
  }

  async uploadCourseThumbnail(base64Data: string): Promise<string> {
    try {
      const url = await UploadCourseImage(base64Data);
      return url;
    } catch (error) {
      console.error('Error uploading course thumbnail:', error);
      throw error;
    }
  }
}

export default new CourseService();