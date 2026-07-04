import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Edit, Trash2, Globe, Check, X, Search, Filter, BookOpen, Users, Loader } from 'lucide-react';
import languageService from '../../services/languageService';
import { Language as LanguageModel } from '../../types/models';

const Language: React.FC = () => {
  const [languages, setLanguages] = useState<LanguageModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<LanguageModel>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  // Fetch languages from backend
  const fetchLanguages = useCallback(async (isNewSearch = false) => {
    if (loadingRef.current || (!hasMore && !isNewSearch)) return;
    
    loadingRef.current = true;
    setLoading(true);
    
    try {
      const response = await languageService.getLanguages({
        search: searchTerm,
        status: filterStatus,
        page: isNewSearch ? 1 : page,
        page_size: 20
      });
      
      if (!response) {
        throw new Error('No response from server');
      }
      
      if (isNewSearch) {
        setLanguages(response.data || []);
        setPage(1);
      } else {
        setLanguages(prev => [...prev, ...(response.data || [])])
      }
      
      setTotalPages(response.total_pages || 1);
      setHasMore(response.page < response.total_pages);
      
      if (!isNewSearch) {
        setPage(prev => prev + 1);
      }
    } catch (error: any) {
      console.error('Failed to fetch languages:', error);
      // Show user-friendly error message
      alert(`Error loading languages: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [searchTerm, filterStatus, page, hasMore]);

  // Handle scroll for pagination
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    
    // Load more when user scrolls to bottom
    if (scrollTop + clientHeight >= scrollHeight - 100 && !loading && hasMore) {
      fetchLanguages();
    }
  }, [fetchLanguages, loading, hasMore]);

  // Initial load and reload on filter changes
  useEffect(() => {
    setLanguages([]);
    setPage(1);
    setHasMore(true);
    fetchLanguages(true);
  }, [searchTerm, filterStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle create language
  const handleCreateLanguage = async () => {
    if (!formData.name || !formData.code) {
      alert('Please enter language name and code');
      return;
    }
    
    setIsCreating(true);
    try {
      await languageService.createLanguage({
        ...formData,
        courses: 0,
        students: 0
      });
      
      setShowCreateModal(false);
      setFormData({});
      // Reload languages
      setLanguages([]);
      setPage(1);
      setHasMore(true);
      fetchLanguages(true);
    } catch (error) {
      console.error('Failed to create language:', error);
      alert('Failed to create language');
    } finally {
      setIsCreating(false);
    }
  };

  // Handle update language
  const handleUpdateLanguage = async (id: string) => {
    if (!formData.name || !formData.code) {
      alert('Please enter language name and code');
      return;
    }
    
    try {
      await languageService.updateLanguage(id, formData);
      setEditingId(null);
      setFormData({});
      // Update local state
      setLanguages(prev => prev.map(lang => 
        lang.id === id ? { ...lang, ...formData } as LanguageModel : lang
      ));
    } catch (error) {
      console.error('Failed to update language:', error);
      alert('Failed to update language');
    }
  };

  // Handle delete language
  const handleDeleteLanguage = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this language?')) {
      try {
        await languageService.deleteLanguage(id);
        // Remove from local state
        setLanguages(prev => prev.filter(lang => lang.id !== id));
      } catch (error) {
        console.error('Failed to delete language:', error);
        alert('Failed to delete language');
      }
    }
  };

  const totalStats = {
    languages: languages.length,
    activeLangs: languages.filter(l => l.status === 'active').length,
    totalCourses: languages.reduce((sum, l) => sum + (l.courses || 0), 0),
    totalStudents: languages.reduce((sum, l) => sum + (l.students || 0), 0)
  };

  return (
    <div style={styles.languagePage}>
      {/* Page Header */}
      <div style={styles.pageHeader}>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.pageTitle}>Languages</h1>
            <p style={styles.pageSubtitle}>Manage available languages for your courses</p>
          </div>
          <button 
            style={styles.btnPrimary}
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={20} />
            Add Language
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, ...styles.statCard1 }}>
          <div style={styles.statIcon}>
            <Globe size={24} />
          </div>
          <div style={styles.statContent}>
            <h3 style={styles.statValue}>{totalStats.languages}</h3>
            <p style={styles.statLabel}>Total Languages</p>
          </div>
          <div style={{ ...styles.statTrend, ...styles.trendUp }}>+2 this month</div>
        </div>

        <div style={{ ...styles.statCard, ...styles.statCard2 }}>
          <div style={styles.statIcon}>
            <Check size={24} />
          </div>
          <div style={styles.statContent}>
            <h3 style={styles.statValue}>{totalStats.activeLangs}</h3>
            <p style={styles.statLabel}>Active Languages</p>
          </div>
          <div style={{ ...styles.statTrend, ...styles.trendUp }}>+1 this week</div>
        </div>

        <div style={{ ...styles.statCard, ...styles.statCard3 }}>
          <div style={styles.statIcon}>
            <BookOpen size={24} />
          </div>
          <div style={styles.statContent}>
            <h3 style={styles.statValue}>{totalStats.totalCourses}</h3>
            <p style={styles.statLabel}>Total Courses</p>
          </div>
          <div style={{ ...styles.statTrend, ...styles.trendUp }}>+12 this month</div>
        </div>

        <div style={{ ...styles.statCard, ...styles.statCard4 }}>
          <div style={styles.statIcon}>
            <Users size={24} />
          </div>
          <div style={styles.statContent}>
            <h3 style={styles.statValue}>{totalStats.totalStudents.toLocaleString()}</h3>
            <p style={styles.statLabel}>Total Students</p>
          </div>
          <div style={{ ...styles.statTrend, ...styles.trendUp }}>+340 this week</div>
        </div>
      </div>

      {/* Filters Section */}
      <div style={styles.filtersSection}>
        <div style={styles.searchBox}>
          <Search style={styles.searchIcon} size={20} />
          <input
            type="text"
            placeholder="Search languages..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={styles.filterButtons}>
          <button 
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'all' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilterStatus('all')}
          >
            All Languages
          </button>
          <button 
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'active' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilterStatus('active')}
          >
            Active
          </button>
          <button 
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'inactive' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilterStatus('inactive')}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* Languages Grid with Scroll */}
      <div 
        ref={scrollContainerRef}
        style={styles.scrollContainer}
        onScroll={handleScroll}
      >
        <div style={styles.languagesGrid}>
          {languages.map((language) => (
            <div key={language.id} style={{
              ...styles.languageCard,
              ...(language.status === 'inactive' ? styles.inactiveCard : {})
            }}>
              {/* Card Header */}
              <div style={styles.cardHeader}>
                <div style={styles.languageFlag}>{language.flag}</div>
                <div style={styles.cardMenu}>
                  <button 
                    style={{ ...styles.iconBtn, ...styles.editBtn }}
                    onClick={() => {
                      if (language.id) {
                        setEditingId(language.id);
                        setFormData(language);
                      }
                    }}
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    style={{ ...styles.iconBtn, ...styles.deleteBtn }}
                    onClick={() => language.id && handleDeleteLanguage(language.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Language Info */}
              {editingId === language.id ? (
                <div style={styles.editForm}>
                  <input
                    style={styles.editInput}
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Language name"
                  />
                  <input
                    style={styles.editInput}
                    value={formData.native_name || ''}
                    onChange={(e) => setFormData({ ...formData, native_name: e.target.value })}
                    placeholder="Native name"
                  />
                  <input
                    style={styles.editInput}
                    value={formData.code || ''}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Code"
                    maxLength={3}
                  />
                  <div style={styles.editActions}>
                    <button
                      style={styles.saveBtn}
                      onClick={() => language.id && handleUpdateLanguage(language.id)}
                    >
                      <Check size={14} /> Save
                    </button>
                    <button
                      style={styles.cancelBtn}
                      onClick={() => {
                        setEditingId(null);
                        setFormData({});
                      }}
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={styles.languageInfo}>
                  <h3 style={styles.languageName}>{language.name}</h3>
                  <p style={styles.languageNative}>{language.native_name}</p>
                  <span style={styles.languageCode}>{language.code?.toUpperCase()}</span>
                </div>
              )}

              {/* Stats */}
              <div style={styles.languageStats}>
                <div style={styles.statItem}>
                  <span style={styles.statNumber}>{language.courses || 0}</span>
                  <span style={styles.statText}>Courses</span>
                </div>
                <div style={styles.statItem}>
                  <span style={styles.statNumber}>{(language.students || 0).toLocaleString()}</span>
                  <span style={styles.statText}>Students</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={styles.progressSection}>
                <div style={styles.progressHeader}>
                  <span style={styles.progressLabel}>Translation Progress</span>
                  <span style={styles.progressValue}>{language.progress || 0}%</span>
                </div>
                <div style={styles.progressBar}>
                  <div 
                    style={{ 
                      ...styles.progressFill,
                      width: `${language.progress || 0}%` 
                    }}
                  ></div>
                </div>
              </div>

              {/* Status Badge */}
              <div style={styles.cardFooter}>
                <span style={{
                  ...styles.statusBadge,
                  ...(language.status === 'active' ? styles.activeBadge : styles.inactiveBadge)
                }}>
                  {language.status === 'active' ? (
                    <>
                      <Check size={14} />
                      Active
                    </>
                  ) : (
                    <>
                      <X size={14} />
                      Inactive
                    </>
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Loading indicator */}
        {loading && (
          <div style={styles.loadingContainer}>
            <Loader style={styles.spinner} size={24} />
            <span>Loading more languages...</span>
          </div>
        )}

        {/* No more data indicator */}
        {!hasMore && languages.length > 0 && (
          <div style={styles.noMoreData}>
            <p>No more languages to load</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && languages.length === 0 && (
          <div style={styles.emptyState}>
            <Globe size={48} style={{ opacity: 0.3 }} />
            <p>No languages found</p>
          </div>
        )}
      </div>

      {/* Create Language Modal */}
      {showCreateModal && (
        <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Add New Language</h2>
            <div style={styles.modalForm}>
              <input
                style={styles.modalInput}
                placeholder="Language name (e.g., English)"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                style={styles.modalInput}
                placeholder="Native name (e.g., English)"
                value={formData.native_name || ''}
                onChange={(e) => setFormData({ ...formData, native_name: e.target.value })}
              />
              <input
                style={styles.modalInput}
                placeholder="Language code (e.g., en)"
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase() })}
                maxLength={3}
              />
              <input
                style={styles.modalInput}
                placeholder="Flag emoji (e.g., 🇺🇸)"
                value={formData.flag || ''}
                onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
              />
              <select
                style={styles.modalInput}
                value={formData.status || 'active'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                style={styles.modalInput}
                type="number"
                placeholder="Progress (0-100)"
                value={formData.progress || 0}
                onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                min="0"
                max="100"
              />
              <div style={styles.modalActions}>
                <button
                  style={styles.modalSaveBtn}
                  onClick={handleCreateLanguage}
                  disabled={isCreating}
                >
                  {isCreating ? <><Loader size={16} /> Creating...</> : 'Create Language'}
                </button>
                <button
                  style={styles.modalCancelBtn}
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormData({});
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Inline styles
const styles = {
  languagePage: {
    flex: 1,
    padding: '2rem',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    position: 'relative' as const,
  },
  pageHeader: {
    marginBottom: '2rem',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '0.5rem',
  },
  pageSubtitle: {
    color: '#64748b',
    fontSize: '1rem',
  },
  btnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    padding: '1.5rem',
    borderRadius: '1rem',
    color: 'white',
    position: 'relative' as const,
    overflow: 'hidden',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.3s ease',
  },
  statCard1: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  statCard2: {
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  statCard3: {
    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  },
  statCard4: {
    background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  },
  statIcon: {
    position: 'absolute' as const,
    top: '1rem',
    right: '1rem',
    opacity: 0.3,
  },
  statContent: {
    position: 'relative' as const,
    zIndex: 1,
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 'bold',
    marginBottom: '0.25rem',
  },
  statLabel: {
    fontSize: '0.875rem',
    opacity: 0.9,
  },
  statTrend: {
    position: 'absolute' as const,
    bottom: '1rem',
    right: '1rem',
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '0.25rem',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  trendUp: {
    color: '#10b981',
  },
  filtersSection: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap' as const,
  },
  searchBox: {
    position: 'relative' as const,
    flex: 1,
    minWidth: '300px',
  },
  searchIcon: {
    position: 'absolute' as const,
    left: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8',
  },
  searchInput: {
    width: '100%',
    padding: '0.75rem 1rem 0.75rem 3rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    backgroundColor: 'white',
  },
  filterButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  filterBtn: {
    padding: '0.75rem 1.5rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem',
    backgroundColor: 'white',
    color: '#64748b',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  filterBtnActive: {
    backgroundColor: '#667eea',
    color: 'white',
    borderColor: '#667eea',
  },
  scrollContainer: {
    maxHeight: 'calc(100vh - 400px)',
    overflowY: 'auto' as const,
    paddingRight: '0.5rem',
  },
  languagesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  languageCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
    border: '1px solid transparent',
  },
  inactiveCard: {
    opacity: 0.7,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  languageFlag: {
    fontSize: '3rem',
  },
  cardMenu: {
    display: 'flex',
    gap: '0.5rem',
  },
  iconBtn: {
    padding: '0.5rem',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: 'transparent',
  },
  editBtn: {
    color: '#3b82f6',
    '&:hover': {
      backgroundColor: '#eff6ff',
    },
  },
  deleteBtn: {
    color: '#ef4444',
    '&:hover': {
      backgroundColor: '#fef2f2',
    },
  },
  languageInfo: {
    marginBottom: '1rem',
  },
  languageName: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '0.25rem',
  },
  languageNative: {
    fontSize: '0.875rem',
    color: '#64748b',
    marginBottom: '0.5rem',
  },
  languageCode: {
    display: 'inline-block',
    padding: '0.25rem 0.5rem',
    backgroundColor: '#f1f5f9',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    color: '#475569',
  },
  languageStats: {
    display: 'flex',
    gap: '2rem',
    marginBottom: '1rem',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.25rem',
  },
  statNumber: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1e293b',
  },
  statText: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    textTransform: 'uppercase' as const,
  },
  progressSection: {
    marginBottom: '1rem',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  progressLabel: {
    fontSize: '0.875rem',
    color: '#64748b',
  },
  progressValue: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1e293b',
  },
  progressBar: {
    height: '8px',
    backgroundColor: '#f1f5f9',
    borderRadius: '9999px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(to right, #667eea, #764ba2)',
    borderRadius: '9999px',
    transition: 'width 0.5s ease',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.375rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '500',
  },
  activeBadge: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  inactiveBadge: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  editForm: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  editInput: {
    padding: '0.5rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
  },
  editActions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem',
  },
  saveBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.375rem 0.75rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    cursor: 'pointer',
  },
  cancelBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.375rem 0.75rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    cursor: 'pointer',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    color: '#64748b',
    gap: '1rem',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
    display: 'inline-block',
  },
  noMoreData: {
    textAlign: 'center' as const,
    padding: '2rem',
    color: '#94a3b8',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem',
    color: '#94a3b8',
    gap: '1rem',
  },
  modalOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    width: '90%',
    maxWidth: '500px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  },
  modalTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
    color: '#1e293b',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  modalInput: {
    padding: '0.75rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    transition: 'border 0.3s ease',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  modalSaveBtn: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  modalCancelBtn: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#f1f5f9',
    color: '#64748b',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
};

export default Language;