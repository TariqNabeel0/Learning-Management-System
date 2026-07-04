// @ts-ignore
const { 
  GetAssessments, 
  GetAssessmentByID, 
  CreateAssessment, 
  UpdateAssessment, 
  DeleteAssessment,
  GetAssessmentsByCourse,
  GetAssessmentQuestions
} = window.go.main.App;

export interface Assessment {
  id?: string;
  title: string;
  description: string;
  courseId: string;
  courseName?: string;
  type: 'Mid-term' | 'Final' | 'Module Test' | 'Certification';
  totalMarks: number;
  passingMarks: number;
  duration: number; // in minutes
  attempts: number;
  instructions: string;
  proctoring: boolean;
  shuffleQuestions: boolean;
  showResults: boolean;
  tags: string[];
  questions: AssessmentQuestion[];
  status?: 'draft' | 'published' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface AssessmentQuestion {
  id?: string;
  question: string;
  type: 'single-choice' | 'multiple-choice' | 'description';
  options?: string[];
  correctAnswer: string | string[];
  difficulty: number; // 1-5
  active: boolean;
}

export interface AssessmentFilter {
  courseId?: string;
  type?: string;
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface AssessmentCreateRequest {
  title: string;
  description: string;
  courseId: string;
  type: 'Mid-term' | 'Final' | 'Module Test' | 'Certification';
  totalMarks: number;
  passingMarks: number;
  duration: number;
  attempts: number;
  instructions: string;
  proctoring: boolean;
  shuffleQuestions: boolean;
  showResults: boolean;
  tags: string[];
  questions: AssessmentQuestion[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class AssessmentService {
  async getAssessments(filter: AssessmentFilter): Promise<PaginatedResponse<Assessment>> {
    try {
      // Check if GetAssessments function exists
      if (typeof GetAssessments !== 'function') {
        console.warn('GetAssessments backend method not implemented yet');
        // Return empty response for testing
        return {
          data: [],
          total: 0,
          page: filter.page || 1,
          pageSize: filter.pageSize || 10,
          totalPages: 0
        };
      }
      
      const result = await GetAssessments(filter);
      return result;
    } catch (error) {
      console.error('Error fetching assessments:', error);
      throw error;
    }
  }

  async getAssessmentById(id: string): Promise<Assessment> {
    try {
      const result = await GetAssessmentByID(id);
      return result;
    } catch (error) {
      console.error('Error fetching assessment:', error);
      throw error;
    }
  }

  async getAssessmentsByCourse(courseId: string): Promise<Assessment[]> {
    try {
      const result = await GetAssessmentsByCourse(courseId);
      return result;
    } catch (error) {
      console.error('Error fetching assessments by course:', error);
      throw error;
    }
  }

  async createAssessment(data: AssessmentCreateRequest): Promise<Assessment> {
    try {
      // Check if CreateAssessment function exists
      if (typeof CreateAssessment !== 'function') {
        console.warn('CreateAssessment backend method not implemented yet');
        // Return a mock response for testing
        return {
          id: Date.now().toString(),
          ...data,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        } as Assessment;
      }
      
      const result = await CreateAssessment(data);
      return result;
    } catch (error) {
      console.error('Error creating assessment:', error);
      throw error;
    }
  }

  async updateAssessment(id: string, data: Partial<Assessment>): Promise<Assessment> {
    try {
      const result = await UpdateAssessment(id, data);
      return result;
    } catch (error) {
      console.error('Error updating assessment:', error);
      throw error;
    }
  }

  async deleteAssessment(id: string): Promise<boolean> {
    try {
      const result = await DeleteAssessment(id);
      return result;
    } catch (error) {
      console.error('Error deleting assessment:', error);
      throw error;
    }
  }

  async getAssessmentQuestions(assessmentId: string): Promise<AssessmentQuestion[]> {
    try {
      const result = await GetAssessmentQuestions(assessmentId);
      return result;
    } catch (error) {
      console.error('Error fetching assessment questions:', error);
      throw error;
    }
  }
}

export default new AssessmentService();