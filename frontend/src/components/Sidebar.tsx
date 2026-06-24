import React from 'react';
import { MessageSquare, Database, Share2, Sparkles, Plus } from 'lucide-react';

interface SidebarProps {
  activeTab: 'chat' | 'knowledge' | 'system';
  setActiveTab: (tab: 'chat' | 'knowledge' | 'system') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'chat', label: 'Chat Assistant', icon: MessageSquare },
    { id: 'knowledge', label: 'Knowledge Base', icon: Database },
    { id: 'system', label: 'System Architecture', icon: Share2 },
  ] as const;

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logoContainer}>
        <div style={styles.logoIcon}>
          <Sparkles size={18} color="white" />
        </div>
        <span style={styles.logoText}>NovaCopilot</span>
      </div>

      <button style={styles.newChatButton} onClick={() => setActiveTab('chat')}>
        <Plus size={18} />
        <span>New Chat</span>
      </button>

      <nav style={styles.nav}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              ...styles.navItem,
              ...(activeTab === item.id ? styles.navItemActive : {}),
            }}
          >
            <item.icon
              size={18}
              style={{
                color: activeTab === item.id ? 'var(--primary)' : 'var(--text-secondary)',
              }}
            />
            <span
              style={{
                ...styles.navLabel,
                color: activeTab === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: activeTab === item.id ? '600' : '500',
              }}
            >
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      <div style={styles.footer}>
        <div style={styles.statusDot}></div>
        <span style={styles.statusText}>Enterprise Secured</span>
      </div>
    </aside>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  sidebar: {
    width: '280px',
    height: '100vh',
    background: 'var(--sidebar-bg)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    zIndex: 10,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '32px',
    padding: '0 8px',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    background: 'linear-gradient(135deg, var(--primary), var(--accent))',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 20px rgba(79, 70, 229, 0.4)',
  },
  logoText: {
    fontSize: '20px',
    fontFamily: "'Outfit', sans-serif",
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  newChatButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    padding: '12px',
    background: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '24px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left',
    width: '100%',
  },
  navItemActive: {
    background: 'rgba(79, 70, 229, 0.1)',
  },
  navLabel: {
    fontSize: '14px',
  },
  footer: {
    marginTop: 'auto',
    padding: '16px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    background: 'var(--success)',
    borderRadius: '50%',
    boxShadow: '0 0 10px var(--success)',
  },
  statusText: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
};

export default Sidebar;
