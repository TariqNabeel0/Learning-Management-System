import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Grid3X3, BookOpen, Users, TrendingUp, Filter, MoreVertical, Loader } from 'lucide-react';
import categoryService from '../../services/categoryService';
import { Category as CategoryModel } from '../../types/models';
import {ShowAlert} from '../../../wailsjs/go/main/App';
const Categories: React.FC = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryModel | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '',
    color: '#667eea',
    status: 'active' as 'active' | 'inactive',
    trending: false
  });
  
  const popularIcons = ['🌐', '📱', '💻', '🎨', '📊', '🔐', '☁️', '🚀', '🎮', '📚', '🎵', '🎬', '💼', '🏥', '🍳', '✈️'];
  const popularColors = ['#667eea', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#3b82f6', '#8b5cf6', '#06b6d4'];
  
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  // Fetch categories from backend
  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await categoryService.getCategories({
        status: filterStatus,
        search: searchTerm,
        order_by: 'order',
        order: 'asc',
        page: 1,
        page_size: 100 // Get all categories for now
      });
      setCategories(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load categories');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Reload when filter status changes
  useEffect(() => {
    if (!loading) {
      fetchCategories();
    }
  }, [filterStatus]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!loading && searchTerm) {
        fetchCategories();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Handle create/update category
  const handleSaveCategory = async () => {
    if (!formData.name || !formData.icon) {
      alert('Please fill in all required fields');
      return;
    }
    
    setSaving(true);
    try {
      if (editingCategory) {
        // Update existing category
        await categoryService.updateCategory(editingCategory.id!, {
          name: formData.name,
          description: formData.description,
          icon: formData.icon,
          color: formData.color,
          status: formData.status,
          trending: formData.trending
        });
      } else {
        // Create new category
        await categoryService.createCategory({
          name: formData.name,
          description: formData.description,
          icon: formData.icon,
          color: formData.color,
          status: formData.status,
          trending: formData.trending
        });
      }
      
      setShowAddModal(false);
      setEditingCategory(null);
      setFormData({
        name: '',
        description: '',
        icon: '',
        color: '#667eea',
        status: 'active',
        trending: false
      });
      
      // Reload categories
      await fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  // Handle delete category
  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    
    try {
      await categoryService.deleteCategory(id);
      await fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to delete category');
    }
  };

  const filteredCategories:any = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cat.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || cat.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const totalStats = {
    categories: categories.length,
    activeCategories: categories.filter(c => c.status === 'active').length,
    totalCourses: categories.reduce((sum, c) => sum + (c.courses || 0), 0),
    totalStudents: categories.reduce((sum, c) => sum + (c.students || 0), 0)
  };

  const styles = {
    page: {
      animation: 'fadeIn 0.5s ease-out',
      width: '100%',
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    header: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      borderRadius: '1rem',
      color: 'white',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
      marginBottom: '2rem'
    },
    headerContent: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap' as 'wrap',
      gap: '1rem'
    },
    title: {
      fontSize: '2rem',
      fontWeight: '700',
      marginBottom: '0.5rem'
    },
    subtitle: {
      fontSize: '1rem',
      opacity: 0.9
    },
    btnPrimary: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      background: 'white',
      color: '#667eea',
      border: 'none',
      borderRadius: '0.75rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
      marginBottom: '2rem'
    },
    statCard: {
      background: 'white',
      padding: '1.5rem',
      borderRadius: '1rem',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      position: 'relative' as 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    },
    filters: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
      flexWrap: 'wrap' as 'wrap',
      alignItems: 'center'
    },
    searchBox: {
      position: 'relative' as 'relative',
      flex: 1,
      maxWidth: '400px'
    },
    searchInput: {
      width: '100%',
      padding: '0.75rem 1rem 0.75rem 3rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease'
    },
    filterBtn: {
      padding: '0.5rem 1rem',
      border: '2px solid #e5e7eb',
      background: 'white',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#4a5568',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    filterBtnActive: {
      background: '#667eea',
      color: 'white',
      borderColor: '#667eea'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.5rem',
      width: '100%'
    },
    card: {
      background: 'white',
      borderRadius: '1rem',
      padding: '1.5rem',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      transition: 'all 0.3s ease',
      position: 'relative' as 'relative',
      overflow: 'hidden',
      border: '2px solid transparent'
    },
    cardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12)'
    },
    trendingBadge: {
      position: 'absolute' as 'absolute',
      top: '1rem',
      right: '1rem',
      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
      color: 'white',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    iconBox: {
      width: '64px',
      height: '64px',
      borderRadius: '1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '2rem',
      marginBottom: '1rem'
    },
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.375rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600'
    },
    progressBar: {
      height: '8px',
      background: '#e5e7eb',
      borderRadius: '4px',
      overflow: 'hidden',
      marginTop: '0.5rem'
    },
    progressFill: {
      height: '100%',
      borderRadius: '4px',
      transition: 'width 0.6s ease'
    },
    modalOverlay: {
      position: 'fixed' as 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.3s ease-out'
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '1.5rem',
      width: '90%',
      maxWidth: '600px',
      maxHeight: '90vh',
      overflow: 'auto',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
      animation: 'slideUp 0.3s ease-out'
    },
    modalHeader: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      color: 'white',
      borderRadius: '1.5rem 1.5rem 0 0'
    },
    modalTitle: {
      fontSize: '1.75rem',
      fontWeight: '700',
      marginBottom: '0.5rem'
    },
    modalSubtitle: {
      fontSize: '1rem',
      opacity: 0.9
    },
    modalBody: {
      padding: '2rem'
    },
    formGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'block',
      marginBottom: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#374151'
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '1rem',
      transition: 'all 0.3s ease'
    },
    textarea: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '1rem',
      transition: 'all 0.3s ease',
      minHeight: '100px',
      resize: 'vertical' as 'vertical'
    },
    iconPicker: {
      display: 'grid',
      gridTemplateColumns: 'repeat(8, 1fr)',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    iconOption: {
      padding: '0.75rem',
      fontSize: '1.5rem',
      border: '2px solid transparent',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      textAlign: 'center' as 'center',
      background: '#f9fafb'
    },
    colorPicker: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.5rem',
      flexWrap: 'wrap' as 'wrap'
    },
    colorOption: {
      width: '40px',
      height: '40px',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '3px solid transparent',
      position: 'relative' as 'relative'
    },
    statusToggle: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    statusOption: {
      flex: 1,
      padding: '0.75rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textAlign: 'center' as 'center',
      fontWeight: '500'
    },
    modalActions: {
      display: 'flex',
      gap: '1rem',
      justifyContent: 'flex-end',
      padding: '1.5rem',
      borderTop: '1px solid #e5e7eb',
      background: '#f9fafb',
      borderRadius: '0 0 1.5rem 1.5rem'
    },
    btnSecondary: {
      padding: '0.75rem 1.5rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      background: 'white',
      color: '#6b7280',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    btnSave: {
      padding: '0.75rem 2rem',
      border: 'none',
      borderRadius: '0.75rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
    }
  };

  
  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>Categories</h1>
            <p style={styles.subtitle}>Organize and manage your course categories</p>
          </div>
          <button 
            style={styles.btnPrimary}
            onClick={() => {
              setFormData({
                name: '',
                description: '',
                icon: '',
                color: '#667eea',
                status: 'active',
                trending: false
              });
              setEditingCategory(null);
              setShowAddModal(true);
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
            }}
          >
            <Plus size={20} />
            New Category
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #f0f0ff 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Grid3X3 size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.categories}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Categories</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #f0fff4 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Grid3X3 size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.activeCategories}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Active Categories</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #fffbeb 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <BookOpen size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.totalCourses}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Courses</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #fef2f2 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Users size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.totalStudents.toLocaleString()}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Students</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.searchBox}>
          <Search 
            size={20} 
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#a0aec0'
            }}
          />
          <input
            type="text"
            placeholder="Search categories..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#667eea';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'all' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilterStatus('all')}
          >
            All Categories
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

      {/* Categories Grid */}
      {loading ? (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <Loader size={40} style={{ animation: 'spin 1s linear infinite', color: '#667eea' }} />
          <p style={{ color: '#6b7280' }}>Loading categories...</p>
        </div>
      ) : error ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          color: '#ef4444'
        }}>
          <p>{error}</p>
          <button 
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
            onClick={fetchCategories}
          >
            Retry
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          color: '#6b7280'
        }}>
          <Grid3X3 size={48} style={{ margin: '0 auto', opacity: 0.3 }} />
          <p style={{ marginTop: '1rem' }}>No categories found</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredCategories.map((category:any) => (
            <div 
              key={category.id} 
              style={{
                ...styles.card,
                opacity: category.status === 'inactive' ? 0.7 : 1,
                borderColor: category.color + '30'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.borderColor = category.color;
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = category.color + '30';
              }}
            >
            {category.trending && (
              <div style={styles.trendingBadge}>
                <TrendingUp size={14} />
                Trending
              </div>
            )}

            <div style={{
              ...styles.iconBox,
              backgroundColor: category.color + '20'
            }}>
              {category.icon}
            </div>

            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              color: '#1a202c',
              marginBottom: '0.5rem'
            }}>
              {category.name}
            </h3>

            <p style={{
              fontSize: '0.875rem',
              color: '#6b7280',
              lineHeight: 1.5,
              marginBottom: '1rem'
            }}>
              {category.description}
            </p>

            <div style={{
              display: 'flex',
              gap: '2rem',
              marginBottom: '1rem',
              padding: '1rem',
              background: '#f9fafb',
              borderRadius: '0.75rem'
            }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  display: 'block',
                  fontSize: '1.25rem',
                  fontWeight: '700',
                  color: '#1a202c'
                }}>
                  {category.courses}
                </span>
                <span style={{
                  fontSize: '0.75rem',
                  color: '#6b7280'
                }}>
                  Courses
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  display: 'block',
                  fontSize: '1.25rem',
                  fontWeight: '700',
                  color: '#1a202c'
                }}>
                  {category.students.toLocaleString()}
                </span>
                <span style={{
                  fontSize: '0.75rem',
                  color: '#6b7280'
                }}>
                  Students
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.5rem',
                fontSize: '0.875rem'
              }}>
                <span style={{ color: '#6b7280' }}>Popularity</span>
                <span style={{ fontWeight: '600', color: '#1a202c' }}>
                  {Math.round((category.students / 3500) * 100)}%
                </span>
              </div>
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${Math.round((category.students / 3500) * 100)}%`,
                    backgroundColor: category.color
                  }}
                />
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{
                ...styles.statusBadge,
                background: category.status === 'active' ? '#d1fae5' : '#fee2e2',
                color: category.status === 'active' ? '#065f46' : '#dc2626'
              }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'currentColor'
                }} />
                {category.status}
              </span>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    borderRadius: '0.5rem',
                    background: '#e0e7ff',
                    color: '#4f46e5',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => {
                    setFormData({
                      name: category.name,
                      description: category.description,
                      icon: category.icon,
                      color: category.color,
                      status: category.status,
                      trending: category.trending
                    });
                    setEditingCategory(category);
                    setShowAddModal(true);
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#4f46e5';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = '#e0e7ff';
                    e.currentTarget.style.color = '#4f46e5';
                  }}
                >
                  <Edit size={16} />
                </button>
                <button 
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    borderRadius: '0.5rem',
                    background: '#fee2e2',
                    color: '#dc2626',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => category.id && handleDeleteCategory(category.id)}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#dc2626';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = '#fee2e2';
                    e.currentTarget.style.color = '#dc2626';
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
          ))}
        </div>
      )}

      {/* Add/Edit Category Modal */}
      {showAddModal && (
        <div 
          style={styles.modalOverlay}
          onClick={() => setShowAddModal(false)}
        >
          <div 
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h2>
              <p style={styles.modalSubtitle}>
                {editingCategory ? 'Update category information' : 'Create a new category for your courses'}
              </p>
            </div>

            <div style={styles.modalBody}>
              {/* Name Field */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Category Name</label>
                <input
                  type="text"
                  placeholder="e.g., Web Development"
                  style={styles.input}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#667eea';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>

              {/* Description Field */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  placeholder="Brief description of this category..."
                  style={styles.textarea}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#667eea';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>

              {/* Icon Picker */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Choose an Icon</label>
                <div style={styles.iconPicker}>
                  {popularIcons.map((icon) => (
                    <div
                      key={icon}
                      style={{
                        ...styles.iconOption,
                        borderColor: formData.icon === icon ? formData.color : 'transparent',
                        background: formData.icon === icon ? formData.color + '20' : '#f9fafb'
                      }}
                      onClick={() => setFormData({ ...formData, icon })}
                      onMouseOver={(e) => {
                        if (formData.icon !== icon) {
                          e.currentTarget.style.background = '#e5e7eb';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (formData.icon !== icon) {
                          e.currentTarget.style.background = '#f9fafb';
                        }
                      }}
                    >
                      {icon}
                    </div>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Category Color</label>
                <div style={styles.colorPicker}>
                  {popularColors.map((color) => (
                    <div
                      key={color}
                      style={{
                        ...styles.colorOption,
                        backgroundColor: color,
                        borderColor: formData.color === color ? '#1f2937' : 'transparent',
                        transform: formData.color === color ? 'scale(1.1)' : 'scale(1)'
                      }}
                      onClick={() => setFormData({ ...formData, color })}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'scale(1.1)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = formData.color === color ? 'scale(1.1)' : 'scale(1)';
                      }}
                    >
                      {formData.color === color && (
                        <span style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          color: 'white',
                          fontSize: '1rem'
                        }}>✓</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Toggle */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Status</label>
                <div style={styles.statusToggle}>
                  <div
                    style={{
                      ...styles.statusOption,
                      backgroundColor: formData.status === 'active' ? '#10b981' : 'white',
                      color: formData.status === 'active' ? 'white' : '#6b7280',
                      borderColor: formData.status === 'active' ? '#10b981' : '#e5e7eb'
                    }}
                    onClick={() => setFormData({ ...formData, status: 'active' })}
                  >
                    Active
                  </div>
                  <div
                    style={{
                      ...styles.statusOption,
                      backgroundColor: formData.status === 'inactive' ? '#ef4444' : 'white',
                      color: formData.status === 'inactive' ? 'white' : '#6b7280',
                      borderColor: formData.status === 'inactive' ? '#ef4444' : '#e5e7eb'
                    }}
                    onClick={() => setFormData({ ...formData, status: 'inactive' })}
                  >
                    Inactive
                  </div>
                </div>
              </div>

              {/* Trending Toggle */}
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <input
                    type="checkbox"
                    checked={formData.trending}
                    onChange={(e) => setFormData({ ...formData, trending: e.target.checked })}
                    style={{ marginRight: '0.5rem' }}
                  />
                  Mark as Trending
                </label>
              </div>

              {/* Preview */}
              {formData.name && formData.icon && (
                <div style={{
                  marginTop: '2rem',
                  padding: '1.5rem',
                  background: '#f9fafb',
                  borderRadius: '1rem',
                  border: '2px dashed #e5e7eb'
                }}>
                  <p style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '1rem'
                  }}>Preview</p>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '0.75rem',
                      backgroundColor: formData.color + '20',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem'
                    }}>
                      {formData.icon}
                    </div>
                    <div>
                      <h4 style={{
                        fontSize: '1.125rem',
                        fontWeight: '700',
                        color: '#1f2937',
                        marginBottom: '0.25rem'
                      }}>{formData.name}</h4>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280'
                      }}>{formData.description || 'No description'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={styles.modalActions}>
              <button
                style={styles.btnSecondary}
                onClick={() => setShowAddModal(false)}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#9ca3af';
                  e.currentTarget.style.color = '#4b5563';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.color = '#6b7280';
                }}
              >
                Cancel
              </button>
              <button
                style={styles.btnSave}
                onClick={handleSaveCategory}
                disabled={saving}
                onMouseOver={(e) => {
                  if (!saving) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!saving) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
                  }
                }}
              >
                {saving ? (
                  <>
                    <Loader size={16} style={{ animation: 'spin 1s linear infinite', marginRight: '0.5rem' }} />
                    Saving...
                  </>
                ) : (
                  editingCategory ? 'Update Category' : 'Create Category'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;