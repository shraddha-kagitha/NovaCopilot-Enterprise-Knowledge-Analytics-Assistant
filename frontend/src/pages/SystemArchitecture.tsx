import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, GitMerge, FileSearch, Database, Cpu, Search, CheckCircle, Zap } from 'lucide-react';

const SystemArchitecture: React.FC = () => {
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>AI Pipeline Architecture</h1>
        <p style={styles.subtitle}>Full-stack visualization of our RAG and Text-to-SQL processing engine.</p>
      </header>

      <div style={styles.diagramContainer}>
        {/* Entry Point */}
        <div style={styles.entrySection}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={styles.nodeMain}
          >
            <MessageSquare size={24} color="var(--primary)" />
            <span style={styles.nodeText}>User Question</span>
          </motion.div>
          <AnimatedLine vertical length={60} />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{...styles.nodeMain, borderColor: 'var(--accent)', background: 'rgba(99, 102, 241, 0.05)'}}
          >
            <GitMerge size={24} color="var(--accent)" />
            <span style={{...styles.nodeText, color: 'var(--accent)'}}>Intelligent Router</span>
          </motion.div>
        </div>

        {/* Split Pipelines */}
        <div style={styles.pipelinesWrapper}>
          <svg style={styles.svgOverlay}>
            <path d="M 450 160 L 450 200 L 250 200 L 250 240" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5,5" />
            <path d="M 450 160 L 450 200 L 650 200 L 650 240" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5,5" />
          </svg>

          {/* RAG Pipeline */}
          <div style={styles.column}>
            <div style={{...styles.routeBadge, color: 'var(--primary)', borderColor: 'var(--primary)'}}>RAG ROUTE</div>
            <div style={styles.nodeList}>
              <PipelineStep icon={Search} text="Embedding Model" />
              <PipelineStep icon={FileSearch} text="FAISS Retrieval" />
              <PipelineStep icon={GitMerge} text="Cross-Encoder Reranker" />
              <PipelineStep icon={Cpu} text="Gemini AI" highlight />
            </div>
          </div>

          {/* SQL Pipeline */}
          <div style={styles.column}>
            <div style={{...styles.routeBadge, color: 'var(--success)', borderColor: 'var(--success)'}}>SQL ROUTE</div>
            <div style={styles.nodeList}>
              <PipelineStep icon={Database} text="Text-to-SQL" />
              <PipelineStep icon={Database} text="PostgreSQL" />
              <PipelineStep icon={CheckCircle} text="Query Results" />
              <PipelineStep icon={Zap} text="Gemini Explanation" highlight />
            </div>
          </div>
        </div>

        {/* Convergence */}
        <div style={styles.convergence}>
          <div style={styles.finalAnswerNode}>
            <CheckCircle size={20} />
            <span>Final Answer Generation</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes flow {
          0% { stroke-dashoffset: 100; }
          100% { stroke-dashoffset: 0; }
        }
        .animated-path {
          stroke: var(--primary);
          stroke-width: 2;
          stroke-dasharray: 10, 10;
          animation: flow 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

const PipelineStep = ({ icon: Icon, text, highlight }: { icon: any, text: string, highlight?: boolean }) => (
  <motion.div 
    whileHover={{ x: 5 }}
    style={{
      ...styles.stepNode,
      ...(highlight ? styles.highlightNode : {})
    }}
  >
    <Icon size={18} color={highlight ? 'white' : 'var(--text-secondary)'} />
    <span style={{ color: highlight ? 'white' : 'var(--text-primary)' }}>{text}</span>
  </motion.div>
);

const AnimatedLine = ({ vertical, length }: { vertical?: boolean, length: number }) => (
  <div style={{
    width: vertical ? '2px' : `${length}px`,
    height: vertical ? `${length}px` : '2px',
    background: 'linear-gradient(to bottom, var(--primary), var(--accent))',
    boxShadow: '0 0 10px rgba(79, 70, 229, 0.4)',
    margin: '10px 0'
  }} />
);

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '48px 40px',
    maxWidth: '1000px',
    margin: '0 auto',
    height: '100%',
    overflowY: 'auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '64px',
  },
  title: {
    fontSize: '32px',
    color: 'var(--text-primary)',
    marginBottom: '12px',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '16px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  diagramContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
  },
  entrySection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    zIndex: 2,
  },
  nodeMain: {
    padding: '16px 32px',
    background: 'var(--card-bg)',
    borderRadius: '16px',
    border: '1px solid var(--primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 0 30px rgba(79, 70, 229, 0.1)',
  },
  nodeText: {
    fontSize: '16px',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  pipelinesWrapper: {
    display: 'flex',
    gap: '40px',
    width: '100%',
    justifyContent: 'center',
    marginTop: '60px',
    position: 'relative',
  },
  svgOverlay: {
    position: 'absolute',
    top: '-60px',
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 0,
  },
  column: {
    flex: 1,
    maxWidth: '320px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
    zIndex: 1,
  },
  routeBadge: {
    fontSize: '11px',
    fontWeight: '900',
    padding: '4px 12px',
    borderRadius: '6px',
    border: '1px solid currentColor',
    background: 'rgba(255,255,255,0.02)',
    letterSpacing: '0.1em',
  },
  nodeList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
  },
  stepNode: {
    padding: '14px 20px',
    background: 'var(--card-bg)',
    borderRadius: '12px',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    fontWeight: '600',
  },
  highlightNode: {
    background: 'linear-gradient(135deg, var(--primary), var(--accent))',
    borderColor: 'transparent',
    boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)',
  },
  convergence: {
    marginTop: '60px',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
  },
  finalAnswerNode: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 40px',
    background: 'rgba(34, 197, 94, 0.1)',
    border: '1px solid var(--success)',
    borderRadius: '100px',
    color: 'var(--success)',
    fontWeight: '700',
    fontSize: '15px',
    boxShadow: '0 0 20px rgba(34, 197, 94, 0.2)',
  },
};

export default SystemArchitecture;
