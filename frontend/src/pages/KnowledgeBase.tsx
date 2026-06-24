import React, { useState, useEffect } from 'react';
import { FileText, Search, X, Eye, ShieldCheck, Zap, Users, Info, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Document {
  id: number;
  title: string;
  file: string;
  category: string;
  summary: string;
  preview: string;
}

const API_BASE_URL = 'http://localhost:8000';

const getIcon = (category: string) => {
  switch (category?.toLowerCase()) {
    case 'human resources':
      return Users;
    case 'security':
      return ShieldCheck;
    case 'it operations':
      return Zap;
    case 'project management':
      return Info;
    case 'engineering':
      return Cpu;
    default:
      return FileText;
  }
};

const KnowledgeBase: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/document-metadata`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch document metadata');
        return res.json();
      })
      .then((data) => {
        setDocuments(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Backend is unavailable or returned an invalid response.');
        setLoading(false);
      });
  }, []);

  const filteredDocs = documents.filter(doc => 
    doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Knowledge Base</h1>
          <p style={styles.subtitle}>Enterprise-grade document search powering the RAG pipeline.</p>
        </div>
        
        <div style={styles.searchBox}>
          <Search size={18} color="var(--text-secondary)" />
          <input 
            type="text" 
            placeholder="Search documents..." 
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {error && (
        <div style={{
          padding: '16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid #ef4444',
          borderRadius: '12px',
          color: '#ef4444',
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '200px',
          color: 'var(--text-secondary)'
        }}>
          Loading enterprise documents...
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredDocs.map((doc) => {
            const CardIcon = getIcon(doc.category);
            return (
              <motion.div
                key={doc.id}
                whileHover={{ y: -5 }}
                style={styles.card}
              >
                <div style={styles.iconWrapper}>
                  <CardIcon size={24} color="var(--primary)" />
                </div>

                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: 'var(--accent)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginBottom: '8px',
                  background: 'rgba(99, 102, 241, 0.1)',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}>{doc.category}</span>
                
                <h3 style={styles.cardTitle}>{doc.title}</h3>
                <p style={styles.cardDescription}>{doc.summary}</p>
                
                <button 
                  style={styles.viewButton}
                  onClick={() => setSelectedDoc(doc)}
                >
                  <Eye size={16} />
                  <span>View Document</span>
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {selectedDoc && (() => {
          const ModalIcon = getIcon(selectedDoc.category);
          return (
            <div style={styles.modalOverlay}>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                style={styles.modal}
              >
                <div style={styles.modalHeader}>
                  <div style={styles.modalTitleRow}>
                    <div style={styles.modalIcon}>
                      <ModalIcon size={20} color="white" />
                    </div>
                    <h2 style={styles.modalTitle}>{selectedDoc.title}</h2>
                  </div>
                  <button onClick={() => setSelectedDoc(null)} style={styles.closeButton}>
                    <X size={20} />
                  </button>
                </div>

                <div style={styles.modalContent}>
                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Category</h4>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '800',
                      color: 'var(--accent)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      background: 'rgba(99, 102, 241, 0.1)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      display: 'inline-block'
                    }}>{selectedDoc.category}</span>
                  </div>

                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Summary</h4>
                    <p style={styles.summaryText}>{selectedDoc.summary}</p>
                  </div>

                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Content Preview</h4>
                    <div style={styles.previewBox}>
                      {selectedDoc.preview}
                    </div>
                  </div>
                </div>

                <div style={styles.modalFooter}>
                  <button 
                    style={styles.downloadButton}
                    onClick={() => window.open(`${API_BASE_URL}/documents/${selectedDoc.file}`, '_blank')}
                  >
                    <Eye size={18} />
                    <span>Open PDF</span>
                  </button>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '48px 40px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '48px',
  },
  title: {
    fontSize: '32px',
    color: 'var(--text-primary)',
    marginBottom: '8px',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '16px',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 20px',
    background: 'var(--card-bg)',
    borderRadius: '12px',
    border: '1px solid var(--border)',
    width: '320px',
  },
  searchInput: {
    background: 'transparent',
    border: 'none',
    color: 'white',
    outline: 'none',
    width: '100%',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    background: 'var(--card-bg)',
    borderRadius: '20px',
    padding: '24px',
    border: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    boxShadow: 'var(--shadow-premium)',
  },
  iconWrapper: {
    width: '48px',
    height: '48px',
    background: 'rgba(79, 70, 229, 0.1)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '10px',
  },
  cardDescription: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
    marginBottom: '24px',
    flex: 1,
  },
  viewButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    width: '100%',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '20px',
  },
  modal: {
    width: '100%',
    maxWidth: '600px',
    background: 'var(--sidebar-bg)',
    borderRadius: '24px',
    border: '1px solid var(--border)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    padding: '24px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  modalIcon: {
    width: '36px',
    height: '36px',
    background: 'var(--primary)',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
  },
  modalContent: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  sectionTitle: {
    fontSize: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--text-secondary)',
    marginBottom: '12px',
    fontWeight: '700',
  },
  summaryText: {
    color: 'var(--text-primary)',
    lineHeight: '1.6',
    fontSize: '15px',
  },
  previewBox: {
    padding: '16px',
    background: 'var(--card-bg)',
    borderRadius: '12px',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontStyle: 'italic',
    lineHeight: '1.6',
  },
  modalFooter: {
    padding: '24px',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  downloadButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    background: 'var(--primary)',
    color: 'white',
    borderRadius: '12px',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
  },
};

export default KnowledgeBase;
