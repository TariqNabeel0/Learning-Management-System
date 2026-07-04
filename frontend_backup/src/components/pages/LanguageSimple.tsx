import React, { useState, useEffect } from 'react';
import { GetLanguages } from '../../../wailsjs/go/main/App';

const LanguageSimple: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const testFetch = async () => {
            try {
                console.log('Testing GetLanguages...');
                const filter = {
                    status: 'all',
                    search: '',
                    order_by: 'name',
                    order: 'asc',
                    page: 1,
                    page_size: 20
                };
                
                const result = await GetLanguages(filter);
                console.log('Raw result:', result);
                setData(result);
            } catch (err: any) {
                console.error('Error:', err);
                setError(err.message || 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        testFetch();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div style={{ padding: '20px' }}>
            <h1>Language Test Page</h1>
            <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
    );
};

export default LanguageSimple;