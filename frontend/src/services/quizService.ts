// @ts-ignore
const { 
  CreateQuiz,
  GetQuizByID,
  UpdateQuiz,
  DeleteQuiz,
  ListQuizzes
} = window.go.main.App;

export interface QuizQuestionContentByLang {
  [languageCode: string]: {
    question: string;
    description: string;
    options?: string[];
    emojis?: string[];
  };
}

export interface QuizQuestion {
  id: string;
  type: 'text' | 'single_choice' | 'multi_choice' | 'star' | 'emoji';
  timestamp: string;
  content: QuizQuestionContentByLang;
  correctAnswer?: string | string[];
  rating?: number;
  selectedEmoji?: string;
}

export interface Quiz {
  id?: string;
  title: string;
  courseId: string;
  languages: string[];
  defaultLanguage: string;
  shuffleQuiz: boolean;
  questions: QuizQuestion[];
  status?: 'draft' | 'published' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface QuizFilter {
  courseId?: string;
  status?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

class QuizService {
  async createQuiz(data: Omit<Quiz, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<Quiz> {
    const result = await CreateQuiz(data);
    return result;
  }

  async getQuizById(id: string): Promise<Quiz> {
    return await GetQuizByID(id);
    }

  async updateQuiz(id: string, data: Partial<Quiz>): Promise<void> {
    await UpdateQuiz(id, data);
  }

  async deleteQuiz(id: string): Promise<boolean> {
    return await DeleteQuiz(id);
  }

  async listQuizzes(filter: QuizFilter): Promise<PaginatedResponse<Quiz>> {
    return await ListQuizzes(filter);
  }
}

export default new QuizService();


