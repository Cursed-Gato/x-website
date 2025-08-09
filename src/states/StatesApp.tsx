import React, { useMemo, useRef, useState } from 'react';
import './States.css';

// SVG Icon Components
const DownloadIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7,10 12,15 17,10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const HeartIcon = ({ filled = false, size = 16 }: { filled?: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);

const BookmarkIcon = ({ filled = false, size = 16 }: { filled?: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>
);

type User = { id: string; name: string } | null;

type StateItem = {
  id: string;
  name: string;
  json: string;
  createdAt: string; // ISO
  authorId: string;
  isPublic: boolean;
  likedBy?: string[]; // userIds who liked
  description?: string;
};

const storage = {
  get<T>(key: string, fallback: T): T {
    try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
  },
  set<T>(key: string, value: T) { localStorage.setItem(key, JSON.stringify(value)); },
};

function useAuth() {
  const [user, setUser] = useState<User>(() => storage.get<User>('states_user', null));
  const login = (name: string) => { const u = { id: crypto.randomUUID(), name }; setUser(u); storage.set('states_user', u); };
  const logout = () => { setUser(null); storage.set('states_user', null as any); };
  return { user, login, logout };
}

function useStates(user: User) {
  const [items, setItems] = useState<StateItem[]>(() => storage.get<StateItem[]>('states_items', []));
  const [favorites, setFavorites] = useState<Record<string, string[]>>(() => storage.get('states_favs', {}));

  const addState = (name: string, jsonText: string, description?: string) => {
    try { JSON.parse(jsonText); } catch { throw new Error('Invalid JSON'); }
    if (!user) throw new Error('Please login');
    const item: StateItem = { id: crypto.randomUUID(), name, json: jsonText, createdAt: new Date().toISOString(), authorId: user.id, isPublic: true, likedBy: [], description };
    const next = [item, ...items]; setItems(next); storage.set('states_items', next);
  };

  const toggleFavorite = (id: string) => {
    if (!user) return;
    const set = new Set(favorites[user.id] || []);
    set.has(id) ? set.delete(id) : set.add(id);
    const next = { ...favorites, [user.id]: Array.from(set) }; setFavorites(next); storage.set('states_favs', next);
  };

  const isFavorite = (id: string) => { if (!user) return false; return (favorites[user.id] || []).includes(id); };

  const downloadFavorites = () => {
    if (!user) return;
    const ids = new Set(favorites[user.id] || []);
    const payload = items.filter(i => ids.has(i.id)).map(i => ({ id: i.id, name: i.name, createdAt: i.createdAt, json: JSON.parse(i.json) }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'favorite-states.json'; a.click(); URL.revokeObjectURL(url);
  };

  const setPrivacy = (id: string, isPublic: boolean) => {
    const next = items.map(i => i.id === id ? { ...i, isPublic } : i);
    setItems(next); storage.set('states_items', next);
  };

  const downloadOne = (item: StateItem) => {
    const data = JSON.parse(item.json);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${item.name || 'state'}.json`; a.click(); URL.revokeObjectURL(url);
  };

  const toggleLike = (id: string) => {
    if (!user) return;
    const next = items.map(i => {
      if (i.id !== id) return i;
      const set = new Set(i.likedBy || []);
      set.has(user.id) ? set.delete(user.id) : set.add(user.id);
      return { ...i, likedBy: Array.from(set) };
    });
    setItems(next); storage.set('states_items', next);
  };

  return { items, addState, toggleFavorite, isFavorite, downloadFavorites, setPrivacy, downloadOne, toggleLike };
}

function useSearch(items: StateItem[]) {
  const [query, setQuery] = useState('');
  const result = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items; return items.filter(i => i.name.toLowerCase().includes(q) || i.json.toLowerCase().includes(q));
  }, [items, query]);
  return { query, setQuery, result };
}

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input ref={ref} {...props} style={{ width:'100%', padding:'0.8rem 1rem', borderRadius:10, border:'1px solid rgba(255,215,0,.25)', background:'rgba(255,255,255,.04)', color:'#fff', outline:'none' }} />
));
Input.displayName = 'Input';
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...rest }) => (
  <button {...rest} style={{ padding:'0.7rem 1.1rem', borderRadius:10, border:'1px solid rgba(255,215,0,.35)', background:'linear-gradient(135deg,#ffd700,#ffef84)', color:'#1a1a1a', fontWeight:800, cursor:'pointer' }}>{children}</button>
);
const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, style, ...rest }) => (
  <div {...rest} style={{ background:'linear-gradient(135deg,#1a1a1a,#2d2d2d)', border:'1px solid rgba(255,215,0,.2)', borderRadius:16, padding:'1rem', boxShadow:'0 10px 30px rgba(0,0,0,.35)', ...style }}>{children}</div>
);

const Switch: React.FC<{checked:boolean; onChange:(v:boolean)=>void;}> = ({ checked, onChange }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    style={{
      display:'inline-flex', alignItems:'center', gap:8, padding:'0.25rem 0.4rem',
      background: checked ? 'linear-gradient(135deg,#ffd700,#ffef84)' : 'rgba(255,255,255,.08)',
      color: checked ? '#1a1a1a' : '#fff', border:'1px solid rgba(255,215,0,.35)', borderRadius:999,
      cursor:'pointer'
    }}
  >
    <span style={{
      width:20, height:20, borderRadius:'50%',
      background: checked ? '#1a1a1a' : 'rgba(255,255,255,.3)',
      boxShadow: checked ? '0 0 0 2px rgba(0,0,0,.2) inset' : 'none'
    }} />
    <span style={{ fontWeight:700, fontSize:12 }}>{checked ? 'Public' : 'Private'}</span>
  </button>
);

const CustomDropdown: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}> = ({ value, onChange, options }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="custom-dropdown" ref={dropdownRef}>
      <button
        className="dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>{selectedOption?.label}</span>
        <svg 
          className={`dropdown-arrow ${isOpen ? 'open' : ''}`}
          width="16" height="16" viewBox="0 0 16 16" fill="none"
        >
          <path d="M4 6L8 10L12 6" stroke="#ffd700" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {isOpen && (
        <div className="dropdown-menu">
          {options.map((option) => (
            <button
              key={option.value}
              className={`dropdown-option ${value === option.value ? 'selected' : ''}`}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const StatesApp: React.FC = () => {
  const { user, login, logout } = useAuth();
  const { items, addState, toggleFavorite, isFavorite, downloadFavorites, setPrivacy, downloadOne, toggleLike } = useStates(user);
  const { query, setQuery, result } = useSearch(items);
  const nameRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState('');
  const [isDragOver, setDragOver] = useState(false);
  const [droppedJson, setDroppedJson] = useState('');
  const [droppedFileName, setDroppedFileName] = useState('');
  const [tab, setTab] = useState<'explore'|'my'|'favorites'>(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.replace('#','') : '';
    if (h === 'add' || h === 'saved') return 'my';
    if (h === 'explore') return 'explore';
    return 'explore';
  });
  const [addStateExpanded, setAddStateExpanded] = useState(false);

  React.useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#','');
      if (h === 'explore') setTab('explore');
      if (h === 'add' || h === 'saved') setTab('my');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const [sortKey, setSortKey] = useState<'likes_desc'|'likes_asc'|'name_asc'|'name_desc'|'fav_first'>('likes_desc');

  const handleAdd = () => {
    const name = nameRef.current?.value?.trim() || '';
    const json = droppedJson;
    const description = descRef.current?.value?.trim() || '';
    if (!name) { setError('Please enter a name'); return; }
    if (!json) { setError('Please drop a .json file'); return; }
    try { addState(name, json, description); setError(''); if (nameRef.current) nameRef.current.value=''; if (descRef.current) descRef.current.value=''; setDroppedJson(''); setDroppedFileName(''); }
    catch (e: any) { setError(e.message || 'Invalid input'); }
  };

  const handleDrop: React.DragEventHandler<HTMLDivElement> = async (e) => {
    e.preventDefault(); e.stopPropagation(); setDragOver(false);
    const file = e.dataTransfer.files?.[0]; if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json')) { setError('Please drop a .json file'); return; }
    const text = await file.text();
    try { JSON.parse(text); } catch { setError('Invalid JSON file'); return; }
    setDroppedJson(text);
    setDroppedFileName(file.name);
    if (nameRef.current && !nameRef.current.value) nameRef.current.value = file.name.replace(/\.json$/i, '');
  };

  const handleRemoveFile = () => {
    setDroppedJson('');
    setDroppedFileName('');
    setError('');
  };

  return (
    <div className="states-shell">
      <header className="states-header">
        <div className="states-header-inner">
          <a href="/" className="brand-link">X Client</a>
          <div>
            {user ? (
              <>
                <span className="muted" style={{ marginRight: 12 }}>Hi, {user.name}</span>
                <Button onClick={logout}>Logout</Button>
              </>
            ) : (
              <Button onClick={() => { const n = prompt('Enter a display name'); if (n) login(n); }}>Login</Button>
            )}
          </div>
        </div>
      </header>

      <main className="states-main">
        {/* Tabs */}
        <div className="tabs">
          <div 
            className="tab-indicator"
            style={{
              transform: `translateX(${
                tab === 'explore' ? '0%' : 
                tab === 'my' ? '100%' : 
                '200%'
              })`
            }}
          />
          {[
            { key:'explore', label:'Explore' },
            { key:'my', label:'My States' },
            { key:'favorites', label:'Favorites' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key as any)} className={`tab-btn ${tab===t.key ? 'active' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'explore' && (
          <div id="explore" className="panel">
            <Card>
              <div style={{ display:'flex', gap:24, alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap' }}>
                <div style={{ flex:1, minWidth: 220 }}>
                  <h3 style={{ marginBottom: '0.75rem' }}>Search</h3>
                  <Input className="input" value={query} onChange={(e)=>setQuery(e.currentTarget.value)} placeholder="Search states by name or JSON..." />
                </div>
                <div style={{ minWidth: 220 }}>
                  <h3 style={{ marginBottom: '0.75rem' }}>Sort</h3>
                  <CustomDropdown
                    value={sortKey}
                    onChange={(value) => setSortKey(value as any)}
                    options={[
                      { value: 'likes_desc', label: 'Most Liked' },
                      { value: 'likes_asc', label: 'Least Liked' },
                      { value: 'name_asc', label: 'Name A-Z' },
                      { value: 'name_desc', label: 'Name Z-A' },
                      { value: 'fav_first', label: 'Favorites First' }
                    ]}
                  />
                </div>
              </div>
            </Card>
            {[...result.filter(i=>i.isPublic)].sort((a,b) => {
              const likesA = (a.likedBy?.length || 0); const likesB = (b.likedBy?.length || 0);
              switch (sortKey) {
                case 'likes_desc': return likesB - likesA;
                case 'likes_asc': return likesA - likesB;
                case 'name_asc': return a.name.localeCompare(b.name);
                case 'name_desc': return b.name.localeCompare(a.name);
                case 'fav_first': {
                  const af = isFavorite(a.id) ? 1 : 0; const bf = isFavorite(b.id) ? 1 : 0; return bf - af || b.createdAt.localeCompare(a.createdAt);
                }
                default: return 0;
              }
            }).map(i => (
              <Card key={i.id}>
                <div className="state-card-header">
                  <div className="state-meta">
                    <h4 className="state-title">{i.name}</h4>
                    <div className="state-info-row">
                      <span className="muted">{new Date(i.createdAt).toLocaleString()}</span>
                      {i.isPublic ? <span className="pill">Public</span> : <span className="pill">Private</span>}
                    </div>
                  </div>
                  <div className="state-actions">
                    <span className="like">♥ {(i.likedBy?.length || 0)}</span>
                    <button className="btn btn-ghost icon-btn" onClick={() => toggleLike(i.id)} title={(user && (i.likedBy||[]).includes(user.id)) ? 'Unlike' : 'Like'}>
                      <HeartIcon filled={!!(user && (i.likedBy||[]).includes(user.id))} size={16} />
                    </button>
                    <button className="btn btn-ghost icon-btn" onClick={() => downloadOne(i)} title="Download">
                      <DownloadIcon size={16} />
                    </button>
                    <button className="btn btn-ghost icon-btn" onClick={() => toggleFavorite(i.id)} title={isFavorite(i.id) ? 'Remove from favorites' : 'Add to favorites'}>
                      <BookmarkIcon filled={isFavorite(i.id)} size={16} />
                    </button>
                  </div>
                </div>
                <details>
                  <summary>Show code</summary>
                  <pre className="code">
{JSON.stringify(JSON.parse(i.json), null, 2)}
                  </pre>
                </details>
              </Card>
            ))}
            {result.filter(i=>i.isPublic).length === 0 && <div style={{ opacity:.7 }}>No public states match your search.</div>}
          </div>
        )}

        {tab === 'my' && (
          <div id="add" className={`my-states-container ${addStateExpanded ? 'expanded' : ''}`}>
            <div className="my-states-grid">
              {/* Add State Section */}
              <div className={`add-state-section ${addStateExpanded ? 'expanded' : 'collapsed'}`}>
                <Card className={`add-state-card ${addStateExpanded ? 'expanded' : 'collapsed'}`} onClick={() => !addStateExpanded && setAddStateExpanded(true)}>
                  <div className="add-state-header">
                    <h3>Add State</h3>
                  </div>
                  {addStateExpanded && (
                    <div className="panel panel-lg add-state-form">
                      <Input className="input" ref={nameRef as any} placeholder="Name" />
                      <div className={`dropzone ${isDragOver ? 'active' : ''} ${droppedFileName ? 'has-file' : ''}`} onDragOver={(e)=>{e.preventDefault(); setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={handleDrop}>
                        {droppedFileName ? (
                          <div className="file-added">
                            <div className="file-info">
                              <span className="file-icon">📄</span>
                              <span className="file-name">{droppedFileName}</span>
                            </div>
                            <button className="remove-file-btn" onClick={handleRemoveFile} type="button">
                              ✕
                            </button>
                          </div>
                        ) : (
                          'Drop .json file here'
                        )}
                      </div>
                      <textarea className="textarea desc" ref={descRef as any} placeholder="Short description (optional)" />
                      {error && <div style={{ color:'#ff8080', fontSize:14 }}>{error}</div>}
                      <Button onClick={handleAdd} disabled={!user}>Save</Button>
                      {!user && <div className="muted" style={{ fontSize:12 }}>Login to save states</div>}
                    </div>
                  )}
                </Card>

                {addStateExpanded && (
                  <Card id="saved">
                    <h3 style={{ marginBottom: '1rem' }}>Favorites</h3>
                    <Button onClick={downloadFavorites} disabled={!user}>Download Favorites</Button>
                  </Card>
                )}
              </div>

              {/* My States Section */}
              <div className={`my-states-section ${addStateExpanded ? 'collapsed' : 'expanded'}`}>
                <h3 
                  className="my-states-title" 
                  onClick={() => addStateExpanded && setAddStateExpanded(false)}
                  style={{ cursor: addStateExpanded ? 'pointer' : 'default' }}
                >
                  My States
                </h3>
                {(user ? items.filter(i=>i.authorId===user.id) : []).map(i => (
                  <Card key={i.id}>
                    <div className="state-card-header">
                      <div className="state-meta">
                        <h4 className="state-title">{i.name}</h4>
                        <div className="state-info-row">
                          <span className="muted">{new Date(i.createdAt).toLocaleString()}</span>
                          <Switch checked={i.isPublic} onChange={(v)=>setPrivacy(i.id, v)} />
                        </div>
                      </div>
                      <div className="state-actions">
                        <span className="like">♥ {(i.likedBy?.length || 0)}</span>
                        <button className="btn btn-ghost icon-btn" onClick={() => toggleLike(i.id)} title={(user && (i.likedBy||[]).includes(user.id)) ? 'Unlike' : 'Like'}>
                          <HeartIcon filled={!!(user && (i.likedBy||[]).includes(user.id))} size={16} />
                        </button>
                        <button className="btn btn-ghost icon-btn" onClick={() => downloadOne(i)} title="Download">
                          <DownloadIcon size={16} />
                        </button>
                        <button className="btn btn-ghost icon-btn" onClick={() => toggleFavorite(i.id)} title={isFavorite(i.id) ? 'Remove from favorites' : 'Add to favorites'}>
                          <BookmarkIcon filled={isFavorite(i.id)} size={16} />
                        </button>
                      </div>
                    </div>
                    <details>
                      <summary>Show code</summary>
                      <pre className="code">
{JSON.stringify(JSON.parse(i.json), null, 2)}
                      </pre>
                    </details>
                  </Card>
                ))}
                {user && items.filter(i=>i.authorId===user.id).length===0 && <div style={{ opacity:.7, padding: '1rem' }}>You haven't added any states yet.</div>}
                {!user && <div style={{ opacity:.7, padding: '1rem' }}>Login to manage your states.</div>}
              </div>
            </div>
          </div>
        )}

        {tab === 'favorites' && (
          <div className="panel">
            <Card>
              <h3 style={{ marginBottom: '1rem' }}>Favorites</h3>
              <Button onClick={downloadFavorites} disabled={!user}>Download All Favorites</Button>
            </Card>
            {(user ? items.filter(i => (storage.get<Record<string,string[]>>('states_favs', {})[user.id] || []).includes(i.id)) : []).map(i => (
              <Card key={i.id}>
                <div className="state-card-header">
                  <div className="state-meta">
                    <h4 className="state-title">{i.name}</h4>
                    <div className="state-info-row">
                      <span className="muted">{new Date(i.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="state-actions">
                    <span className="like">♥ {(i.likedBy?.length || 0)}</span>
                    <button className="btn btn-ghost icon-btn" onClick={() => downloadOne(i)} title="Download">
                      <DownloadIcon size={16} />
                    </button>
                    <button className="btn btn-ghost icon-btn" onClick={() => toggleFavorite(i.id)} title="Remove from favorites">
                      <BookmarkIcon filled={true} size={16} />
                    </button>
                  </div>
                </div>
                <details>
                  <summary>Show code</summary>
                  <pre className="code">
{JSON.stringify(JSON.parse(i.json), null, 2)}
                  </pre>
                </details>
              </Card>
            ))}
            {user && (storage.get<Record<string,string[]>>('states_favs', {})[user.id] || []).length===0 && <div style={{ opacity:.7 }}>No favorites yet.</div>}
            {!user && <div style={{ opacity:.7 }}>Login to view favorites.</div>}
          </div>
        )}
      </main>
    </div>
  );
};

export default StatesApp;

