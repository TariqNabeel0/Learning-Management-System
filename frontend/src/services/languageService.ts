// @ts-ignore - Ignore TypeScript errors for Wails generated files
import { GetLanguages, GetLanguageByID, CreateLanguage, UpdateLanguage, DeleteLanguage } from '../../wailsjs/go/main/App';
import { Language, LanguageFilter, PaginatedResponse } from '../types/models';
import { safeWailsCall } from './wailsWrapper';

class LanguageService {
    async getLanguages(filter: LanguageFilter = {}): Promise<PaginatedResponse<Language>> {
        const defaultFilter = {
            status: filter.status || 'all',
            search: filter.search || '',
            order_by: filter.order_by || 'name',
            order: filter.order || 'asc',
            page: filter.page || 1,
            page_size: filter.page_size || 20
        };

        return safeWailsCall(async () => {
            console.log('Calling GetLanguages with filter:', defaultFilter);
            const response = await GetLanguages(defaultFilter as any);
            console.log('GetLanguages response:', response);
            
            // Ensure response has the expected structure
            if (!response || typeof response !== 'object') {
                throw new Error('Invalid response from server');
            }
            
            // Check if response.data exists and is an array
            if (!response.data || !Array.isArray(response.data)) {
                console.warn('Response data is not an array, defaulting to empty array');
                response.data = [];
            }
            
            return response as PaginatedResponse<Language>;
        }, {
            data: [],
            total: 0,
            page: 1,
            page_size: 20,
            total_pages: 0
        });
    }

    async getLanguageById(id: string): Promise<Language> {
        return safeWailsCall(async () => {
            const response = await GetLanguageByID(id);
            return response as Language;
        });
    }

    async createLanguage(language: Partial<Language>): Promise<Language> {
        return safeWailsCall(async () => {
            const newLanguage = {
                name: language.name || '',
                code: language.code || '',
                native_name: language.native_name || '',
                flag: language.flag || '',
                status: language.status || 'active',
                progress: language.progress || 0,
                courses: 0,
                students: 0,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } as any;

            const response = await CreateLanguage(newLanguage);
            return response as Language;
        });
    }

    async updateLanguage(id: string, language: Partial<Language>): Promise<void> {
        return safeWailsCall(async () => {
            const updateData = {
                ...language,
                updated_at: new Date().toISOString()
            } as any;

            await UpdateLanguage(id, updateData);
        });
    }

    async deleteLanguage(id: string): Promise<void> {
        return safeWailsCall(async () => {
            await DeleteLanguage(id);
        });
    }
}

export default new LanguageService();