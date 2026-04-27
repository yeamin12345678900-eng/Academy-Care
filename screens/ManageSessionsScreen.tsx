
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface Session {
  id: string;
  name: string;
  location: string;
  lastActive: string;
  icon: string;
  type: 'mobile' | 'desktop' | 'tablet';
  os: string;
  browser?: string;
  ip: string;
  loginTime: string;
}

const ManageSessionsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [currentDevice, setCurrentDevice] = useState({
    name: 'Unknown Device',
    os: 'Unknown OS',
    browser: 'Unknown Browser',
    ip: 'Detecting...',
    location: 'Detecting...',
    loginTime: new Date().toLocaleString()
  });

  const [otherSessions, setOtherSessions] = useState<Session[]>([]);

  useEffect(() => {
    // Detect OS and Browser
    const ua = navigator.userAgent;
    let os = "Unknown OS";
    let browser = "Unknown Browser";
    let name = "Web Device";
    let icon = "devices";

    if (ua.indexOf("Win") !== -1) os = "Windows";
    if (ua.indexOf("Mac") !== -1) os = "macOS";
    if (ua.indexOf("X11") !== -1) os = "UNIX";
    if (ua.indexOf("Linux") !== -1) os = "Linux";
    if (ua.indexOf("Android") !== -1) os = "Android";
    if (ua.indexOf("iPhone") !== -1) os = "iOS";

    if (ua.indexOf("Chrome") !== -1) browser = "Chrome";
    else if (ua.indexOf("Safari") !== -1) browser = "Safari";
    else if (ua.indexOf("Firefox") !== -1) browser = "Firefox";
    else if (ua.indexOf("MSIE") !== -1 || !!(document as any).documentMode === true) browser = "IE";

    if (os === "Windows" || os === "macOS") {
      name = `${os} Desktop`;
      icon = "desktop_windows";
    } else if (os === "Android" || os === "iOS") {
      name = os === "iOS" ? "iPhone / iPad" : "Android Device";
      icon = "phone_iphone";
    }

    // Try to get IP and Location
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        setCurrentDevice(prev => ({
          ...prev,
          name,
          os,
          browser,
          ip: data.ip || 'Unknown',
          location: `${data.city || ''}, ${data.country_name || ''}`.trim() || 'Unknown Location'
        }));
      })
      .catch(() => {
        setCurrentDevice(prev => ({
          ...prev,
          name,
          os,
          browser,
          ip: 'Unavailable',
          location: 'Unknown'
        }));
      });
  }, []);

  const handleLogoutSession = (id: string) => {
    setOtherSessions(prev => prev.filter(s => s.id !== id));
    showToast('Session logged out successfully');
  };

  const handleLogoutAllClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogoutAll = () => {
    setOtherSessions([]);
    setShowLogoutConfirm(false);
    showToast('Logged out from all other devices');
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display overflow-x-hidden">
      {/* Top App Bar */}
      <div className="flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-slate-200/10 dark:border-white/10">
        <button 
          onClick={() => navigate('/account-security')}
          className="text-slate-800 dark:text-white flex size-10 shrink-0 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h1 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-10">Active Sessions</h1>
      </div>

      {/* Body Text */}
      <div className="px-4 pt-4 text-center sm:text-left">
        <p className="text-slate-600 dark:text-slate-400 text-sm font-normal leading-relaxed">
          This is a list of devices that have logged into your account. You can log out of any sessions you don't recognize.
        </p>
      </div>

      <div className="flex flex-col gap-1 px-4 py-6">
        {/* Current Device Session */}
        <div className="flex flex-col gap-4 bg-white dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/50 shadow-sm shadow-black/5">
          <div className="flex items-start gap-4">
            <div className="text-primary flex items-center justify-center rounded-2xl bg-primary/10 shrink-0 size-14">
              <span className="material-symbols-outlined text-4xl">
                {currentDevice.os === 'iOS' || currentDevice.os === 'Android' ? 'phone_iphone' : 'desktop_windows'}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-center gap-0.5">
              <p className="text-slate-900 dark:text-white text-lg font-bold leading-tight">{currentDevice.name}</p>
              <div className="flex items-center gap-2">
                <span className="flex size-2 rounded-full bg-green-500 animate-pulse"></span>
                <p className="text-green-500 dark:text-green-400 text-sm font-bold leading-normal uppercase text-[10px] tracking-wider">Active Now</p>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-normal mt-1 opacity-80">Browser: {currentDevice.browser}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-2 pt-4 border-t border-slate-100 dark:border-slate-800/50">
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Operating System</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-200">{currentDevice.os}</p>
            </div>
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Your IP Address</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-200 font-mono tracking-tight">{currentDevice.ip}</p>
            </div>
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Approx. Location</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-200">{currentDevice.location}</p>
            </div>
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Session Started</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-200">{currentDevice.loginTime.split(',')[0]}</p>
            </div>
          </div>
        </div>

        {/* Other Devices Section Title */}
        {otherSessions.length > 0 ? (
          <>
            <h2 className="text-slate-500 dark:text-slate-400 text-sm font-semibold leading-normal uppercase tracking-wider px-4 pt-8 pb-2">Other Sessions</h2>
            {/* Other Sessions List */}
            {otherSessions.map((session) => (
              <div key={session.id} className="flex flex-col gap-4 bg-background-light dark:bg-background-dark p-4 rounded-xl border border-slate-200 dark:border-slate-800 animate-fade-in shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="text-slate-800 dark:text-white flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-700 shrink-0 size-12">
                    <span className="material-symbols-outlined text-3xl">{session.icon}</span>
                  </div>
                  <div className="flex flex-1 flex-col justify-center">
                    <p className="text-slate-900 dark:text-white text-base font-medium leading-normal line-clamp-1">{session.name}</p>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-normal leading-normal line-clamp-2">{session.lastActive}</p>
                  </div>
                  <div className="shrink-0">
                    <button 
                      onClick={() => handleLogoutSession(session.id)}
                      className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 px-4 bg-red-500/10 text-red-500 text-sm font-medium leading-normal w-fit transition-colors hover:bg-red-500/20"
                    >
                      <span className="truncate">Log Out</span>
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">OS:</span> {session.os}</p>
                  {session.browser && <p><span className="font-medium text-slate-700 dark:text-slate-300">Browser:</span> {session.browser}</p>}
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">Location:</span> {session.location}</p>
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">IP Address:</span> {session.ip}</p>
                  <p><span className="font-medium text-slate-700 dark:text-slate-300">Login time:</span> {session.loginTime}</p>
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="mt-12 flex flex-col items-center justify-center text-center px-8 opacity-60">
            <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-slate-700 mb-4">devices_other</span>
            <h3 className="font-bold text-slate-900 dark:text-white">No cross-device sessions</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
              You are currently logged in only on this device. Future sessions on other devices will appear here.
            </p>
          </div>
        )}
      </div>

      {/* Global Action Button */}
      {otherSessions.length > 0 && (
        <div className="sticky bottom-0 w-full p-4 bg-background-light dark:bg-background-dark border-t border-slate-200 dark:border-slate-800 mt-auto">
          <button 
            onClick={handleLogoutAllClick}
            className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl h-12 px-6 bg-red-600 text-white text-base font-bold leading-normal transition-colors hover:bg-red-700 active:scale-[0.98]"
          >
            <span className="truncate">Log Out from All Devices</span>
          </button>
        </div>
      )}

      {/* Log Out All Devices Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 h-full w-full bg-black/60 backdrop-blur-sm"
            onClick={() => setShowLogoutConfirm(false)}
          ></div>
          
          {/* BottomSheet/Modal Dialog Box */}
          <div className="relative flex w-full max-w-md flex-col items-stretch rounded-t-3xl bg-white dark:bg-[#1c1c1e] pb-10 animate-slide-up shadow-2xl">
            {/* BottomSheetHandle */}
            <div className="flex h-5 w-full items-center justify-center pt-2 pb-1">
              <div className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-800"></div>
            </div>
            
            {/* Headline and icon */}
            <div className="px-6 py-4 flex items-center gap-4">
               <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-500/10">
                <span className="material-symbols-outlined text-3xl text-red-500">logout</span>
              </div>
              <div className="flex-1">
                <h3 className="text-slate-900 dark:text-white text-xl font-bold leading-tight font-display">Security Check</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Logging out from other devices</p>
              </div>
            </div>
            
            {/* BodyText */}
            <p className="text-slate-600 dark:text-slate-400 text-sm font-normal leading-relaxed pb-8 px-6 font-display">
              This will immediately terminate all active sessions on other phones, tablets, or computers. This action cannot be undone.
            </p>
            
            {/* ButtonGroup */}
            <div className="flex flex-col gap-3 px-6">
              <button 
                onClick={handleConfirmLogoutAll}
                className="flex items-center justify-center overflow-hidden rounded-xl h-14 bg-red-500 text-white text-base font-bold transition-all hover:bg-red-600 active:scale-[0.98]"
              >
                Log Out Everywhere
              </button>
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="flex items-center justify-center overflow-hidden rounded-xl h-14 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-base font-bold transition-all hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSessionsScreen;
