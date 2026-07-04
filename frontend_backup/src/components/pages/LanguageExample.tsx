import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Globe, Check, X, Search } from 'lucide-react';
import languageService from '../../services/languageService';
import { Language } from '../../types/models';

const LanguageExample: React.FC = () => {
    const [languages, setLanguages] = useState<Language[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

    // Fetch languages from backend
    const fetchLanguages = async () => {
        setLoading(true);
        try {
            const response = await languageService.getLanguages({
                search: searchTerm,
                status: filterStatus,
                page: 1,
                page_size: 20
            });
            setLanguages(response.data);
        } catch (error) {
            console.error('Failed to fetch languages:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load languages on component mount
    useEffect(() => {
        fetchLanguages();
    }, [searchTerm, filterStatus]);

    // Handle create language
    const handleCreateLanguage = async () => {
        try {
            const newLanguage = await languageService.createLanguage({
                name: 'New Language',
                code: 'nl',
                native_name: 'New Language Native',
                flag: '🏳️',
                status: 'active',
                progress: 0
            });
            console.log('Language created:', newLanguage);
            fetchLanguages(); // Refresh list
        } catch (error) {
            console.error('Failed to create language:', error);
        }
    };

    // Handle update language
    const handleUpdateLanguage = async (id: string) => {
        try {
            await languageService.updateLanguage(id, {
                progress: 100
            });
            console.log('Language updated');
            fetchLanguages(); // Refresh list
        } catch (error) {
            console.error('Failed to update language:', error);
        }
    };

    // Handle delete language
    const handleDeleteLanguage = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this language?')) {
            try {
                await languageService.deleteLanguage(id);
                console.log('Language deleted');
                fetchLanguages(); // Refresh list
            } catch (error) {
                console.error('Failed to delete language:', error);
            }
        }
    };

    return (
        <div>
            <h1>Language Management (Wails Example)</h1>
            
            {/* Add button */}
            <button onClick={handleCreateLanguage}>
                <Plus size={20} />
                Add Language
            </button>

            {/* Search and filters */}
            <div>
                <input
                    type="text"
                    placeholder="Search languages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
                    <option value="all">All</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {/* Languages list */}
            {loading ? (
                <p>Loading...</p>
            ) : (
                <div>
                    {languages.map(language => (
                        <div key={language.id}>
                            <h3>{language.name} ({language.code})</h3>
                            <p>Status: {language.status}</p>
                            <p>Progress: {language.progress}%</p>
                            <button onClick={() => language.id && handleUpdateLanguage(language.id)}>
                                <Edit size={16} />
                            </button>
                            <button onClick={() => language.id && handleDeleteLanguage(language.id)}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageExample;