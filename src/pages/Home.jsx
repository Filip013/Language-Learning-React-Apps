import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Settings, ChevronDown, Database, Globe, LogOut, Wrench, Gamepad2, History, XCircle, Trash2, DownloadCloud } from 'lucide-react';
import firebase, { auth, db } from '../firebase';
import { isTauri, invoke } from '@tauri-apps/api/core';
import ThemeToggle from '../components/common/ThemeToggle';
import { courseConfigs } from '../config/courseConfigs';

const ALL_COURSES = [
    { id: "ancient_greek", name: "Ancient Greek", url: "/ancient-greek", color: "hover:border-amber-600", flag: "📜" },
    { id: "dutch", name: "Dutch", url: "/dutch", color: "hover:border-orange-500", flag: "🇳🇱" },
    { id: "french", name: "French", url: "/french", color: "hover:border-blue-600", flag: "🇫🇷" },
    { id: "german", name: "German", url: "/german", color: "hover:border-yellow-500", flag: "🇩🇪" },
    { id: "greek", name: "Modern Greek", url: "/greek", color: "hover:border-cyan-500", flag: "🇬🇷" },
    { id: "hungarian", name: "Hungarian", url: "/hungarian", color: "hover:border-blue-500", flag: "🇭🇺" },
    { id: "italian", name: "Italian", url: "/italian", color: "hover:border-emerald-500", flag: "🇮🇹" },
    { id: "japanese", name: "Japanese", url: "/japanese", color: "hover:border-rose-500", flag: "🇯🇵" },
    { id: "latin", name: "Latin", url: "/latin", color: "hover:border-amber-500", flag: "🏛️" },
    { id: "lingocraft", name: "LingoCraft", url: "/lingocraft", color: "hover:border-emerald-500", flag: "🌍" },
    { id: "mandarin", name: "Mandarin", url: "/mandarin", color: "hover:border-red-500", flag: "🇹🇼" },
    { id: "norwegian", name: "Norwegian", url: "/norwegian", color: "hover:border-rose-600", flag: "🇳🇴" },
    { id: "portuguese", name: "Portuguese", url: "/portuguese", color: "hover:border-emerald-600", flag: "🇵🇹" },
    { id: "romanian", name: "Romanian", url: "/romanian", color: "hover:border-indigo-500", flag: "🇷🇴" },
    { id: "russian", name: "Russian", url: "/russian", color: "hover:border-sky-500", flag: "🇷🇺" },
    { id: "spanish", name: "Spanish", url: "/spanish", color: "hover:border-amber-500", flag: "🇪🇸" },
];

const PINNED_ORDER = ["hungarian", "lingocraft", "mandarin"];

// Upcoming focus order; Other Languages renders remaining courses in reverse-cycle order
// (most recently completed top-left -> next up for focus bottom-right).
const ROTATION_ORDER = [
    "japanese",
    "latin",
    "ancient_greek",
    "norwegian",
    "dutch",
    "german",
    "french",
    "italian",
    "spanish",
    "portuguese",
    "romanian",
    "russian",
    "greek"
];

const LESSONS_PER_ROTATION = 5;
const ROTATION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

function computeCourseRotation(storedRotation, logs, now = Date.now()) {
    const fallbackFocus = ROTATION_ORDER[0];
    let focusId = ROTATION_ORDER.includes(storedRotation?.focusId) ? storedRotation.focusId : fallbackFocus;
    let sinceTimestamp = typeof storedRotation?.sinceTimestamp === 'number' ? storedRotation.sinceTimestamp : 0;
    const windowStart = now - ROTATION_WINDOW_MS;

    let currentNetCount = 0;
    let steps = 0;

    while (steps < ROTATION_ORDER.length) {
        const focusAppId = courseConfigs[focusId]?.dbAppId;
        const effectiveStart = Math.max(sinceTimestamp, windowStart);

        let net = 0;
        let rotatedAt = null;

        for (const log of logs) {
            if (!log || log.appId !== focusAppId) continue;
            const ts = typeof log.timestamp === 'number' ? log.timestamp : 0;
            if (ts < effectiveStart) continue;

            if (log.action === 'import') {
                net += 1;
                if (net >= LESSONS_PER_ROTATION) {
                    rotatedAt = ts;
                    break;
                }
            } else if (log.action === 'delete') {
                net = Math.max(0, net - 1);
            }
        }

        if (rotatedAt !== null) {
            const nextIdx = (ROTATION_ORDER.indexOf(focusId) + 1) % ROTATION_ORDER.length;
            focusId = ROTATION_ORDER[nextIdx];
            sinceTimestamp = rotatedAt;
            steps += 1;
        } else {
            currentNetCount = net;
            break;
        }
    }

    return { focusId, sinceTimestamp, currentNetCount };
}

const ApiKeyManager = ({ title, description, storageKey, user }) => {
    const [savedKey, setSavedKey] = useState(localStorage.getItem(storageKey) || '');
    const [inputKey, setInputKey] = useState('');

    useEffect(() => {
        if (!user) return;
        db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid).get().then(snap => {
            if (snap.exists && snap.data()[storageKey]) {
                const cloudKey = snap.data()[storageKey];
                localStorage.setItem(storageKey, cloudKey); 
                setSavedKey(cloudKey);
            }
        });
    }, [user, storageKey]);

    const handleSave = async () => {
        if (!inputKey.trim()) return;
        localStorage.setItem(storageKey, inputKey.trim());
        setSavedKey(inputKey.trim());
        setInputKey(''); 
        if (user) await db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid).set({ [storageKey]: inputKey.trim() }, { merge: true });
    };

    const handleRemove = async () => {
        localStorage.removeItem(storageKey);
        setSavedKey('');
        if (user) await db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid).set({ [storageKey]: firebase.firestore.FieldValue.delete() }, { merge: true });
    };

    return (
        <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm border border-stone-200 dark:border-zinc-800 transition-colors">
            <h3 className="text-sm sm:text-md font-bold text-stone-800 dark:text-zinc-100 mb-0.5">{title}</h3>
            <p className="text-stone-500 dark:text-zinc-400 text-[11px] sm:text-xs mb-3">{description}</p>
            {savedKey ? (
                <div className="flex items-center justify-between bg-stone-50 dark:bg-zinc-950 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-stone-200 dark:border-zinc-800">
                    <span className="text-emerald-600 dark:text-emerald-500 font-bold text-xs sm:text-sm flex items-center gap-1.5">✓ Synced</span>
                    <button onClick={handleRemove} className="text-stone-400 hover:text-red-500 font-bold text-xs sm:text-sm transition-colors">Remove</button>
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                    <input type="password" value={inputKey} onChange={e => setInputKey(e.target.value)} placeholder="AIzaSy..." className="flex-1 border rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-stone-500/30 bg-stone-50 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-200 outline-none transition-colors" />
                    <button onClick={handleSave} className="bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 text-xs sm:text-sm font-bold px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl transition-transform active:scale-95">Save</button>
                </div>
            )}
        </div>
    );
};

export default function Home() {
    const [user, setUser] = useState(auth.currentUser);
    const [activePanel, setActivePanel] = useState(null); // null | 'tools' | 'settings'
    const [storedRotation, setStoredRotation] = useState(null);
    const [userDocLoaded, setUserDocLoaded] = useState(false);
    const [recentLogs, setRecentLogs] = useState([]);
    const [logsLoaded, setLogsLoaded] = useState(false);
    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [activityLogs, setActivityLogs] = useState([]);
    const [deletingLogId, setDeletingLogId] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [pastedToken, setPastedToken] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    useEffect(() => {
        if (!user || !isLogModalOpen) return;
        const unsub = db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid).collection('logs')
            .orderBy('timestamp', 'desc')
            .limit(50) // Fetch the last 50 actions
            .onSnapshot(snap => {
                setActivityLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            });
        return () => unsub();
    }, [user, isLogModalOpen]);

    const navigate = useNavigate();

    useEffect(() => {
        const unsub = auth.onAuthStateChanged(setUser);
        return () => unsub();
    }, []);

    useEffect(() => {
        if (!user) {
            setStoredRotation(null);
            setUserDocLoaded(false);
            setRecentLogs([]);
            setLogsLoaded(false);
            return;
        }

        const userRef = db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid);
        const unsubUser = userRef.onSnapshot(snap => {
            setStoredRotation(snap.exists ? (snap.data().courseRotation || null) : null);
            setUserDocLoaded(true);
        });

        const windowStart = Date.now() - ROTATION_WINDOW_MS;
        const unsubLogs = userRef.collection('logs')
            .where('timestamp', '>=', windowStart)
            .orderBy('timestamp', 'asc')
            .onSnapshot(snap => {
                setRecentLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                setLogsLoaded(true);
            });

        return () => {
            unsubUser();
            unsubLogs();
        };
    }, [user]);



    useEffect(() => {
        if (!isTauri()) return;
        let unlisten = null;
        import('@tauri-apps/plugin-deep-link').then(({ onOpenUrl }) => {
            onOpenUrl((urls) => {
                for (const urlStr of urls) {
                    try {
                        const url = new URL(urlStr);
                        const token = url.searchParams.get('token');
                        if (token) {
                            const credential = auth.GoogleAuthProvider.credential(token.trim());
                            auth.signInWithCredential(credential).then(() => {
                                window.location.reload();
                            });
                        }
                    } catch (e) {
                        console.error("Deep link parse error:", e);
                    }
                }
            }).then(fn => { unlisten = fn; });
        }).catch(console.error);

        return () => { if (unlisten) unlisten(); };
    }, []);

    const handleLogin = async () => {
        if (isTauri()) {
            try {
                const { openUrl } = await import('@tauri-apps/plugin-opener');
                const authProxyUrl = "https://lingo-hub-nine.vercel.app/desktop-auth?source=tauri";
                
                // 1. Open system browser to Vercel Auth proxy
                openUrl(authProxyUrl).catch(console.error);
                
                // 2. Open in-app Auth Modal with token input
                setPastedToken('');
                setShowAuthModal(true);
                
                // 3. Start background TCP listener for desktop
                invoke('start_auth_server').then(async (token) => {
                    if (token && token.trim()) {
                        const credential = auth.GoogleAuthProvider.credential(token.trim());
                        await auth.signInWithCredential(credential);
                        setShowAuthModal(false);
                        window.location.reload();
                    }
                }).catch(console.error);
            } catch (err) {
                console.error("Tauri Auth Error:", err);
                alert("Auth Error: " + (err.message || err));
            }
        } else {
            try {
                const provider = new auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
            } catch (err) {
                console.error("Google Sign-In error:", err);
                alert(`Sign in failed: ${err.message || err}`);
            }
        }
    };

    const handleSubmitPastedToken = async () => {
        if (!pastedToken.trim()) return;
        setAuthLoading(true);
        try {
            const credential = auth.GoogleAuthProvider.credential(pastedToken.trim());
            await auth.signInWithCredential(credential);
            setShowAuthModal(false);
            window.location.reload();
        } catch (err) {
            console.error("Auth Token Error:", err);
            alert("Invalid or expired token: " + (err.message || err));
        } finally {
            setAuthLoading(false);
        }
    };

    const handleCourseClick = (e, course) => {
        e.preventDefault();
        navigate(course.url);
    };

    const rotationState = useMemo(
        () => computeCourseRotation(storedRotation, recentLogs),
        [storedRotation, recentLogs]
    );

    useEffect(() => {
        if (!user || !userDocLoaded || !logsLoaded) return;
        const needsInit = !storedRotation;
        const changed = storedRotation?.focusId !== rotationState.focusId || storedRotation?.sinceTimestamp !== rotationState.sinceTimestamp;
        if (needsInit || changed) {
            db.collection('lingo-hub').doc('hub').collection('users').doc(user.uid).set({
                courseRotation: {
                    focusId: rotationState.focusId,
                    sinceTimestamp: rotationState.sinceTimestamp
                }
            }, { merge: true }).catch(err => console.error("Failed to save courseRotation", err));
        }
    }, [user, userDocLoaded, logsLoaded, storedRotation, rotationState.focusId, rotationState.sinceTimestamp]);

    const focusIdx = ROTATION_ORDER.indexOf(rotationState.focusId);
    const activePinnedIds = [...PINNED_ORDER, rotationState.focusId];
    const pinnedCourses = activePinnedIds.map(id => ALL_COURSES.find(c => c.id === id)).filter(Boolean);

    const otherCourses = [];
    for (let offset = 1; offset < ROTATION_ORDER.length; offset++) {
        const idx = (focusIdx - offset + ROTATION_ORDER.length) % ROTATION_ORDER.length;
        const course = ALL_COURSES.find(c => c.id === ROTATION_ORDER[idx]);
        if (course) otherCourses.push(course);
    }

    const CourseCard = ({ course }) => (
        <a href={course.url} onClick={e => handleCourseClick(e, course)} className={`group flex items-center justify-between bg-white dark:bg-zinc-900 px-3 py-[9px] sm:p-4 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition-all border border-stone-200 dark:border-zinc-800 ${course.color} active:scale-[0.98]`}>
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center rounded-[9px] sm:rounded-xl bg-stone-50 dark:bg-zinc-950 border border-stone-100 dark:border-zinc-800 text-base sm:text-[19px] shadow-inner">
                    {course.flag}
                </div>
                <h2 className="text-[14.5px] sm:text-[16.5px] font-bold text-stone-800 dark:text-zinc-100 truncate">{course.name}</h2>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-1.5 sm:ml-2">
                {course.id === rotationState.focusId && (
                    <span
                        title="Focus lesson progress"
                        className="bg-amber-100 dark:bg-amber-900/40 border border-amber-200 dark:border-amber-800/60 text-[9.5px] sm:text-[10px] font-black tracking-wider text-amber-700 dark:text-amber-400 px-1.5 sm:px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap"
                    >
                        {Math.min(rotationState.currentNetCount + 1, LESSONS_PER_ROTATION)}/{LESSONS_PER_ROTATION}
                    </span>
                )}
                <span className="text-[15px] sm:text-base text-stone-300 dark:text-zinc-600 font-bold group-hover:translate-x-1 group-hover:text-stone-500 dark:group-hover:text-zinc-400 transition-all">&rarr;</span>
            </div>
        </a>
    );

    const renderAuthModal = () => {
        if (!showAuthModal) return null;

        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in">
                <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl shadow-xl border border-stone-200 dark:border-zinc-800 overflow-hidden">
                    <div className="flex items-center justify-between p-4 sm:p-6 border-b border-stone-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="bg-stone-100 dark:bg-zinc-800 p-1.5 sm:p-2 rounded-lg sm:rounded-xl">
                                <Globe size={18} className="text-stone-700 dark:text-zinc-300" />
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-stone-800 dark:text-zinc-100">Finish Sign-In</h3>
                        </div>
                        <button onClick={() => setShowAuthModal(false)} className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors">
                            <XCircle size={22} />
                        </button>
                    </div>

                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 bg-stone-50 dark:bg-zinc-950/50">
                        <p className="text-xs sm:text-sm text-stone-500 dark:text-zinc-400 font-medium leading-relaxed">
                            Your browser should have opened the sign-in page. After signing in, copy the token shown there and paste it below:
                        </p>
                        <input
                            type="text"
                            value={pastedToken}
                            onChange={(e) => setPastedToken(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitPastedToken(); }}
                            placeholder="Paste your auth token here..."
                            autoFocus
                            className="w-full bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-stone-800 dark:text-zinc-100 placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500"
                        />
                        <button
                            onClick={handleSubmitPastedToken}
                            disabled={authLoading || !pastedToken.trim()}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center gap-2"
                        >
                            <Database size={18} />
                            {authLoading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    if (!user) return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-stone-50 dark:bg-zinc-950 transition-colors duration-500 font-sans">
            <div className="bg-white dark:bg-zinc-900 p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] shadow-sm border border-stone-200 dark:border-zinc-800 text-center max-w-sm w-full">
                <div className="flex justify-center mb-4 sm:mb-6"><div className="bg-stone-100 dark:bg-zinc-800 p-3 sm:p-4 rounded-2xl sm:rounded-3xl"><Globe size={32} className="text-stone-800 dark:text-zinc-100 sm:w-[40px] sm:h-[40px]" /></div></div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2 sm:mb-3 text-stone-800 dark:text-zinc-100 tracking-tight">Cloud Hub</h1>
                <p className="text-stone-500 dark:text-zinc-400 text-xs sm:text-sm mb-6 sm:mb-8 font-medium">Access your language databases.</p>
                <button onClick={handleLogin} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer">
                    <Database size={20} />
                    Sign in to sync
                </button>
            </div>
            {renderAuthModal()}
        </div>
    );

    const handleDeleteLog = async (logId) => {
        if (!user) return;
        try {
            await db.collection('lingo-hub')
                .doc('hub')
                .collection('users')
                .doc(user.uid)
                .collection('logs')
                .doc(logId)
                .delete();
            setDeletingLogId(null); // Reset after deleting
        } catch (error) {
            console.error("Failed to delete log entry:", error);
        }
    };

    const renderActivityLogModal = () => {
        if (!isLogModalOpen) return null;

        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in">
                <div className="w-full max-w-xl h-[85vh] sm:h-[80vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl shadow-xl border border-stone-200 dark:border-zinc-800 overflow-hidden">
                    
                    <div className="flex items-center justify-between p-4 sm:p-6 border-b border-stone-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="bg-stone-100 dark:bg-zinc-800 p-1.5 sm:p-2 rounded-lg sm:rounded-xl">
                                <History size={18} className="text-stone-700 dark:text-zinc-300" />
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-stone-800 dark:text-zinc-100">Activity Log</h3>
                        </div>
                        <button onClick={() => { setIsLogModalOpen(false); setDeletingLogId(null); }} className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors">
                            <XCircle size={22} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 sm:space-y-3 bg-stone-50 dark:bg-zinc-950/50">
                        {activityLogs.length === 0 ? (
                            <p className="text-center text-stone-500 dark:text-zinc-500 mt-10 text-xs sm:text-sm font-medium">No activity recorded yet.</p>
                        ) : (
                            activityLogs.map(log => (
                                <div key={log.id} className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl border border-stone-200 dark:border-zinc-800 shadow-sm">
                                    <div className={`p-1.5 sm:p-2 rounded-full shrink-0 ${log.action === 'import' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-500' : 'bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-500'}`}>
                                        {log.action === 'import' ? <DownloadCloud size={14} className="sm:w-[16px] sm:h-[16px]" /> : <Trash2 size={14} className="sm:w-[16px] sm:h-[16px]" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-1 gap-1">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                                                {log.courseName}
                                            </span>
                                            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
                                                <span className="text-[10px] sm:text-xs text-stone-400 dark:text-zinc-500 whitespace-nowrap">
                                                    {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                
                                                {deletingLogId === log.id ? (
                                                    <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/30 px-1.5 py-0.5 rounded border border-red-100 dark:border-red-900/50">
                                                        <span className="text-[9px] font-bold text-red-500 uppercase tracking-wider">Sure?</span>
                                                        <button onClick={() => handleDeleteLog(log.id)} className="text-[10px] font-bold text-red-600 dark:text-red-400 hover:underline">Yes</button>
                                                        <span className="text-stone-300 dark:text-zinc-700 text-[9px]">|</span>
                                                        <button onClick={() => setDeletingLogId(null)} className="text-[10px] font-bold text-stone-500 dark:text-zinc-400 hover:underline">No</button>
                                                    </div>
                                                ) : (
                                                    <button 
                                                        onClick={() => setDeletingLogId(log.id)}
                                                        className="text-stone-300 hover:text-red-500 dark:text-zinc-600 dark:hover:text-red-500 transition-colors"
                                                        title="Delete this entry"
                                                    >
                                                        <Trash2 size={12} className="sm:w-[14px] sm:h-[14px]" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-xs sm:text-sm font-medium text-stone-800 dark:text-zinc-200 truncate">
                                            {log.action === 'import' ? 'Imported' : 'Deleted'}: {log.episodeTitle}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 transition-colors duration-500 font-sans text-stone-900 dark:text-zinc-100">
            <nav className="sticky top-0 z-50 border-b backdrop-blur-md px-4 py-3 sm:px-6 sm:py-4 flex justify-between items-center border-stone-200/80 dark:border-zinc-800/80 bg-stone-50/80 dark:bg-zinc-950/80">
                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="bg-stone-800 dark:bg-zinc-100 text-white dark:text-zinc-900 p-1.5 sm:p-2 rounded-lg sm:rounded-xl"><Globe size={16} className="sm:w-[18px] sm:h-[18px]" /></div>
                    <span className="font-bold tracking-tight text-base sm:text-lg">Cloud Hub</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                    <ThemeToggle className="border-stone-200 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-600 dark:text-stone-300" />
                    <button onClick={() => auth.signOut()} className="p-1.5 sm:p-2 rounded-full border border-red-200 dark:border-red-900/50 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                        <LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
                    </button>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto py-6 px-4 sm:py-12 sm:px-6 animate-in fade-in duration-500">
                <header className="mb-6 sm:mb-10 flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                    <div>
                        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-1">Welcome back.</h1>
                        <p className="text-xs sm:text-sm text-stone-500 dark:text-zinc-400 font-medium">Select a master database to continue.</p>
                    </div>
                    
                    {/* Toggle Buttons */}
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <button 
                            onClick={() => setActivePanel(activePanel === 'tools' ? null : 'tools')} 
                            className={`flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl border font-bold text-xs sm:text-sm transition-all shadow-sm ${activePanel === 'tools' ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white border-transparent' : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 text-stone-700 dark:text-zinc-300'}`}
                        >
                            <Gamepad2 size={16} className="sm:w-[18px] sm:h-[18px]" /> Games & Tools <ChevronDown size={14} className={`transition-transform ${activePanel === 'tools' ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <button 
                            onClick={() => setActivePanel(activePanel === 'settings' ? null : 'settings')} 
                            className={`flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl border font-bold text-xs sm:text-sm transition-all shadow-sm ${activePanel === 'settings' ? 'bg-stone-800 text-white dark:bg-white dark:text-zinc-900 border-transparent' : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 text-stone-700 dark:text-zinc-300'}`}
                        >
                            <Settings size={16} className="sm:w-[18px] sm:h-[18px]" /> API & Config <ChevronDown size={14} className={`transition-transform ${activePanel === 'settings' ? 'rotate-180' : ''}`} />
                        </button>
                    </div>
                </header>
                
                {/* Tools Panel */}
                {activePanel === 'tools' && (
                    <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-4 sm:p-8 rounded-2xl sm:rounded-[2rem] border border-indigo-100 dark:border-indigo-900/50 mb-6 sm:mb-12 animate-in slide-in-from-top-4">
                        <h3 className="text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-200">Interactive Experiments</h3>
                        <p className="text-[11px] sm:text-xs text-indigo-600/70 dark:text-indigo-400/70 mt-0.5 mb-4">Supplemental learning mini-games and tools.</p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                            <Link to="/character-drill" className="flex flex-col p-4 bg-white dark:bg-zinc-900 border border-indigo-100 dark:border-indigo-900/50 rounded-xl sm:rounded-2xl hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all active:scale-[0.99] group">
                                <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2.5">
                                    <Gamepad2 size={18} />
                                </div>
                                <h4 className="font-bold text-sm sm:text-base text-stone-800 dark:text-zinc-100 mb-0.5">Character Drills</h4>
                                <p className="text-[11px] sm:text-xs text-stone-500 dark:text-zinc-400 leading-normal">AI-generated radical assembly and visual discrimination.</p>
                            </Link>
                        </div>
                    </div>
                )}

                {/* Settings Panel */}
                {activePanel === 'settings' && (
                    <div className="bg-stone-100/50 dark:bg-zinc-900/50 p-4 sm:p-8 rounded-2xl sm:rounded-[2rem] border border-stone-200 dark:border-zinc-800 mb-6 sm:mb-12 animate-in slide-in-from-top-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                            <ApiKeyManager user={user} title="Free Gemini Key" description="Powers TTS voice (4 Live, low effort) and AI Translate (Flash Lite)." storageKey="geminiApiKey" />
                            <ApiKeyManager user={user} title="Paid Gemini Key" description="Powers LingoCraft (Helium) and course lesson generation (Neon)." storageKey="geminiPaidApiKey" />
                        </div>
                        
                        <div className="border-t border-stone-200 dark:border-zinc-800 pt-6 sm:pt-8">
                            <h3 className="text-xs sm:text-sm font-bold text-stone-800 dark:text-zinc-100">Service Apps</h3>
                            <p className="text-[11px] sm:text-xs text-stone-500 dark:text-zinc-400 mt-0.5 mb-3">Tools for managing internal master data.</p>
                            <div className="flex gap-2 sm:gap-3 flex-wrap">
                                <button onClick={() => setIsLogModalOpen(true)} className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl transition-transform hover:bg-stone-50 dark:hover:bg-zinc-800 active:scale-95">
                                    <History size={14} className="sm:w-[16px] sm:h-[16px]" /> Activity Log
                                </button>
                                <Link to="/batch-updater" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl transition-transform hover:bg-stone-50 dark:hover:bg-zinc-800 active:scale-95"><Wrench size={14} className="sm:w-[16px] sm:h-[16px]" /> Batch Updater</Link>
                                <Link to="/migrate" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl transition-transform hover:bg-stone-50 dark:hover:bg-zinc-800 active:scale-95"><Database size={14} className="sm:w-[16px] sm:h-[16px]" /> Data Migration</Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Course Grid */}
                <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-zinc-500 mb-3 sm:mb-4 ml-1 sm:ml-2">Pinned Courses</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-10">
                    {pinnedCourses.map(c => <CourseCard key={c.id} course={c} />)}
                </div>
                
                <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-zinc-500 mb-3 sm:mb-4 ml-1 sm:ml-2 mt-2 sm:mt-4">Other Languages</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 pb-8 sm:pb-12">
                    {otherCourses.map(c => <CourseCard key={c.id} course={c} />)}
                </div>
            </main>
            {renderActivityLogModal()}
            {renderAuthModal()}
        </div>
    );
}