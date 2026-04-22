import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, onSnapshot, query, where, addDoc, updateDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, Dealer, Installation, Withdrawal, Coupon } from './types';
import { 
  QrCode, User as UserIcon, Wallet, History, Plus, CheckCircle, 
  Clock, AlertCircle, LogOut, Globe, Menu, X, ChevronRight, 
  Camera, MapPin, Search, Filter, Users, Settings, Bell, Download, Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Translations ---
const translations = {
  en: {
    appName: "B&B Dost",
    subtitle: "Powered by B-Tech / Beeta Fan",
    signIn: "Sign In",
    signUp: "Sign Up",
    phone: "Phone Number",
    password: "Password",
    fullName: "Full Name",
    fatherName: "Father Name",
    cnic: "CNIC",
    whatsapp: "WhatsApp Number",
    easypaisa: "EasyPaisa Number",
    jazzcash: "JazzCash Number",
    dealerCode: "Dealer Code",
    province: "Province",
    city: "City",
    zone: "Zone",
    continue: "Continue",
    pendingApproval: "Pending Approval",
    pendingMessage: "Your account is under admin verification.",
    refreshStatus: "Refresh Status",
    walletPoints: "Wallet Points",
    totalInstallations: "Total Installations",
    bonusEarned: "Bonus Earned",
    scanCoupon: "Scan Coupon",
    addInstallation: "Add Installation",
    wallet: "Wallet",
    history: "Installation History",
    bonusProgress: "Bonus Progress",
    withdraw: "Withdraw",
    minWithdraw: "Minimum withdrawal: 3000 points",
    profile: "Profile",
    logout: "Logout",
    language: "Language",
    adminPanel: "Admin Panel",
    approve: "Approve",
    reject: "Reject",
    block: "Block",
    installations: "Installations",
    users: "Users",
    dealers: "Dealers",
    withdrawals: "Withdrawals",
    customerName: "Customer Name",
    address: "Address",
    location: "Location",
    proof: "Required Proof",
    instPhoto: "Installation Photo",
    invPhoto: "Invoice Photo",
    submit: "Submit",
    scanDealerQR: "Scan Dealer QR Code",
    enterManual: "Enter Dealer Code Manually",
    selectLocation: "Select Location",
    bonusRule: "Complete 3000 points to get 500 bonus points",
    offlineMode: "Offline Mode",
    onlineMode: "Online Mode",
    enableNotifications: "Enable Notifications",
    notificationsEnabled: "Notifications Enabled"
  },
  ur: {
    appName: "بی اینڈ بی دوست",
    subtitle: "بی ٹیک / بیتا فین کے تعاون سے",
    signIn: "سائن ان",
    signUp: "سائن اپ",
    phone: "فون نمبر",
    password: "پاس ورڈ",
    fullName: "پورا نام",
    fatherName: "والد کا نام",
    cnic: "شناختی کارڈ نمبر",
    whatsapp: "واٹس ایپ نمبر",
    easypaisa: "ایزی پیسہ نمبر",
    jazzcash: "جاز کیش نمبر",
    dealerCode: "ڈیلر کوڈ",
    province: "صوبہ",
    city: "شہر",
    zone: "زون",
    continue: "جاری رکھیں",
    pendingApproval: "منظوری کا انتظار",
    pendingMessage: "آپ کا اکاؤنٹ ایڈمن کی تصدیق کے تحت ہے۔",
    refreshStatus: "اسٹیٹس ریفریش کریں",
    walletPoints: "والٹ پوائنٹس",
    totalInstallations: "کل انسٹالیشنز",
    bonusEarned: "حاصل کردہ بونس",
    scanCoupon: "کوپن اسکین کریں",
    addInstallation: "انسٹالیشن شامل کریں",
    wallet: "والٹ",
    history: "انسٹالیشن کی تاریخ",
    bonusProgress: "بونس کی ترقی",
    withdraw: "رقم نکالیں",
    minWithdraw: "کم از کم رقم: 3000 پوائنٹس",
    profile: "پروفائل",
    logout: "لاگ آؤٹ",
    language: "زبان",
    adminPanel: "ایڈمن پینل",
    approve: "منظور کریں",
    reject: "مسترد کریں",
    block: "بلاک کریں",
    installations: "انسٹالیشنز",
    users: "صارفین",
    dealers: "ڈیلرز",
    withdrawals: "رقم کی واپسی",
    customerName: "گاہک کا نام",
    address: "پتہ",
    location: "مقام",
    proof: "مطلوبہ ثبوت",
    instPhoto: "انسٹالیشن فوٹو",
    invPhoto: "انوائس فوٹو",
    submit: "جمع کرائیں",
    scanDealerQR: "ڈیلر کیو آر کوڈ اسکین کریں",
    enterManual: "ڈیلر کوڈ دستی طور پر درج کریں",
    selectLocation: "مقام منتخب کریں",
    bonusRule: "500 بونس پوائنٹس حاصل کرنے کے لیے 3000 پوائنٹس مکمل کریں",
    offlineMode: "آف لائن موڈ",
    onlineMode: "آن لائن موڈ",
    enableNotifications: "اطلاعات فعال کریں",
    notificationsEnabled: "اطلاعات فعال ہیں"
  }
};

// --- Contexts ---
const LanguageContext = createContext<{
  lang: 'en' | 'ur';
  setLang: (lang: 'en' | 'ur') => void;
  t: typeof translations.en;
}>({ lang: 'en', setLang: () => {}, t: translations.en });

const AuthContext = createContext<{
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}>({ user: null, profile: null, loading: true });

// --- Components ---

const Button = ({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button 
    className={cn(
      "w-full py-4 px-6 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100",
      "bg-[#0052CC] text-white shadow-lg shadow-blue-500/30",
      className
    )}
    {...props}
  />
);

const Input = ({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="space-y-1">
    <label className="text-sm font-medium text-gray-600 px-1">{label}</label>
    <input 
      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0052CC] focus:border-transparent outline-none transition-all"
      {...props}
    />
  </div>
);

// --- Screens ---

const SplashScreen = () => {
  const navigate = useNavigate();
  const { t } = useContext(LanguageContext);

  useEffect(() => {
    const timer = setTimeout(() => navigate('/dealer-scan'), 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-white p-8">
      <motion.div 
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="w-48 h-48 bg-[#0052CC] rounded-3xl flex items-center justify-center mb-8 shadow-2xl"
      >
        <span className="text-white text-6xl font-black italic">B-Tech</span>
      </motion.div>
      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-4xl font-black text-[#0052CC] mb-2"
      >
        {t.appName}
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-gray-500 font-medium"
      >
        {t.subtitle}
      </motion.p>
    </div>
  );
};

const DealerScanScreen = () => {
  const navigate = useNavigate();
  const { t } = useContext(LanguageContext);
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleManualSubmit = async () => {
    if (manualCode) {
      setLoading(true);
      try {
        // Check if dealer code exists and fetch details
        const dealersRef = collection(db, 'dealers');
        const q = query(dealersRef, where('dealer_code', '==', manualCode.toUpperCase()));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const dealerData = snapshot.docs[0].data();
          localStorage.setItem('dealer_code', manualCode.toUpperCase());
          
          // If dealer has location details, save them and skip zone selection
          if (dealerData.province && dealerData.city && dealerData.zone) {
            localStorage.setItem('location', JSON.stringify({
              province: dealerData.province,
              city: dealerData.city,
              zone: dealerData.zone
            }));
            navigate('/auth');
          } else {
            navigate('/zone-selection');
          }
        } else {
          // If dealer not found, still allow but go to zone selection
          localStorage.setItem('dealer_code', manualCode.toUpperCase());
          navigate('/zone-selection');
        }
      } catch (err) {
        console.error("Dealer fetch error:", err);
        localStorage.setItem('dealer_code', manualCode.toUpperCase());
        navigate('/zone-selection');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white p-6 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="w-full aspect-square max-w-xs border-4 border-dashed border-[#0052CC] rounded-3xl flex flex-col items-center justify-center p-8 bg-blue-50">
          <QrCode className="w-24 h-24 text-[#0052CC] mb-4" />
          <p className="text-center font-bold text-[#0052CC]">{t.scanDealerQR}</p>
        </div>
        
        <div className="w-full space-y-4">
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400">OR</span></div>
          </div>
          
          <Input 
            label={t.enterManual}
            placeholder="e.g. DLR-001"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <Button onClick={handleManualSubmit} disabled={!manualCode || loading}>
            {loading ? "Checking..." : t.continue}
          </Button>
        </div>
      </div>
    </div>
  );
};

const ZoneSelectionScreen = () => {
  const navigate = useNavigate();
  const { t } = useContext(LanguageContext);
  
  const savedLocation = JSON.parse(localStorage.getItem('location') || '{}');
  const [province, setProvince] = useState(savedLocation.province || '');
  const [city, setCity] = useState(savedLocation.city || '');
  const [zone, setZone] = useState(savedLocation.zone || '');

  const handleContinue = () => {
    localStorage.setItem('location', JSON.stringify({ province, city, zone }));
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-white p-6 flex flex-col">
      <h1 className="text-2xl font-black text-[#0052CC] mb-8">{t.selectLocation}</h1>
      <div className="space-y-6 flex-1">
        <Input label={t.province} placeholder="Punjab" value={province} onChange={(e) => setProvince(e.target.value)} />
        <Input label={t.city} placeholder="Lahore" value={city} onChange={(e) => setCity(e.target.value)} />
        <Input label={t.zone} placeholder="DHA Zone" value={zone} onChange={(e) => setZone(e.target.value)} />
      </div>
      <Button onClick={handleContinue} disabled={!province || !city || !zone}>
        {t.continue}
      </Button>
    </div>
  );
};

const AuthScreen = () => {
  const { t } = useContext(LanguageContext);
  const [isSignIn, setIsSignIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Form states
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [cnic, setCnic] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [easypaisa, setEasypaisa] = useState('');
  const [jazzcash, setJazzcash] = useState('');

  const [error, setError] = useState<string | null>(null);

  const handleAuth = async () => {
    setError(null);
    setLoading(true);
    
    // Sanitize inputs
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanCnic = cnic.replace(/\D/g, '');
    
    if (!cleanPhone || cleanPhone.length < 10) {
      setError("Please enter a valid phone number.");
      setLoading(false);
      return;
    }

    if (!isSignIn && cleanCnic.length !== 13) {
      setError("CNIC must be 13 digits.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      if (isSignIn) {
        await signInWithEmailAndPassword(auth, `${cleanPhone}@bbdost.com`, password);
      } else {
        if (!name || !fatherName) {
          setError("Please fill all required fields.");
          setLoading(false);
          return;
        }

        const userCred = await createUserWithEmailAndPassword(auth, `${cleanPhone}@bbdost.com`, password);
        const location = JSON.parse(localStorage.getItem('location') || '{}');
        const dealerCode = localStorage.getItem('dealer_code') || '';
        
        await setDoc(doc(db, 'users', userCred.user.uid), {
          uid: userCred.user.uid,
          name,
          father_name: fatherName,
          cnic: cleanCnic,
          phone: cleanPhone,
          whatsapp,
          easypaisa,
          jazzcash,
          dealer_id: dealerCode,
          zone_id: location.zone || 'General',
          status: 'pending',
          points: 0,
          bonus_points: 0,
          role: 'user',
          created_at: new Date().toISOString()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password Auth is not enabled in Firebase. Please go to Firebase Console > Authentication > Sign-in method and enable 'Email/Password'.");
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError("Invalid phone number or password.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("This phone number is already registered.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Check if user exists in Firestore, if not create as admin if email matches
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', result.user.uid), {
          uid: result.user.uid,
          name: result.user.displayName || 'Admin',
          email: result.user.email,
          role: result.user.email === 'syedking726@gmail.com' ? 'admin' : 'user',
          status: 'approved',
          created_at: new Date().toISOString()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError("Google Login failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-6 overflow-y-auto">
      <div className="flex bg-gray-100 p-1 rounded-2xl mb-8">
        <button 
          onClick={() => { setIsSignIn(true); setError(null); }}
          className={cn("flex-1 py-3 rounded-xl font-bold transition-all", isSignIn ? "bg-white shadow-sm text-[#0052CC]" : "text-gray-500")}
        >
          {t.signIn}
        </button>
        <button 
          onClick={() => { setIsSignIn(false); setError(null); }}
          className={cn("flex-1 py-3 rounded-xl font-bold transition-all", !isSignIn ? "bg-white shadow-sm text-[#0052CC]" : "text-gray-500")}
        >
          {t.signUp}
        </button>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center space-x-3 text-red-600 text-sm font-medium"
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      <div className="space-y-4 mb-8">
        {isSignIn && (
          <button 
            onClick={handleAdminGoogleLogin}
            className="w-full flex items-center justify-center space-x-3 py-4 border-2 border-gray-100 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            <span>Login as Admin (Google)</span>
          </button>
        )}

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-100" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400">OR</span></div>
        </div>

        {!isSignIn && (
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 mb-6">
            <div className="flex items-center space-x-2 text-[#0052CC] mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-xs font-black uppercase tracking-wider">Location Details</span>
            </div>
            <p className="text-sm font-bold text-gray-700">
              Dealer: <span className="text-[#0052CC]">{localStorage.getItem('dealer_code') || 'N/A'}</span>
            </p>
            <p className="text-xs text-gray-500">
              {JSON.parse(localStorage.getItem('location') || '{}').province}, {JSON.parse(localStorage.getItem('location') || '{}').city} ({JSON.parse(localStorage.getItem('location') || '{}').zone})
            </p>
          </div>
        )}

        {!isSignIn && (
          <>
            <Input label={t.fullName} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter Full Name" />
            <Input label={t.fatherName} value={fatherName} onChange={(e) => setFatherName(e.target.value)} placeholder="Enter Father Name" />
            <Input label={t.cnic} value={cnic} onChange={(e) => setCnic(e.target.value)} placeholder="13 digits (no dashes)" maxLength={15} />
          </>
        )}
        <Input label={t.phone} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xxxxxxxxx" />
        {!isSignIn && (
          <>
            <Input label={t.whatsapp} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Optional" />
            <Input label={t.easypaisa} value={easypaisa} onChange={(e) => setEasypaisa(e.target.value)} placeholder="Optional" />
            <Input label={t.jazzcash} value={jazzcash} onChange={(e) => setJazzcash(e.target.value)} placeholder="Optional" />
          </>
        )}
        <Input label={t.password} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" />
      </div>

      <Button onClick={handleAuth} disabled={loading}>
        {loading ? (
          <div className="flex items-center justify-center space-x-2">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            <span>Processing...</span>
          </div>
        ) : (isSignIn ? t.signIn : t.signUp)}
      </Button>

      <button 
        onClick={() => navigate('/dealer-scan')}
        className="w-full mt-4 py-3 text-gray-400 text-sm font-medium hover:text-[#0052CC] transition-colors"
      >
        ← Back to Dealer Scan
      </button>
    </div>
  );
};

const PendingApprovalScreen = () => {
  const { t } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const navigate = useNavigate();

  const checkStatus = () => {
    if (profile?.status === 'approved') navigate('/dashboard');
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-white p-8 text-center">
      <Clock className="w-24 h-24 text-orange-500 mb-6 animate-pulse" />
      <h1 className="text-2xl font-black text-gray-900 mb-2">{t.pendingApproval}</h1>
      <p className="text-gray-500 mb-8">{t.pendingMessage}</p>
      <Button onClick={checkStatus}>{t.refreshStatus}</Button>
    </div>
  );
};

const Dashboard = () => {
  const { profile } = useContext(AuthContext);
  const { t } = useContext(LanguageContext);
  const navigate = useNavigate();
  const [recentInst, setRecentInst] = useState<Installation[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notifPermission, setNotifPermission] = useState(Notification.permission);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    if (profile) {
      const q = query(
        collection(db, 'installations'), 
        where('user_id', '==', profile.uid)
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Installation));
        setRecentInst(docs.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 3));
      });
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        unsubscribe();
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [profile]);

  const requestNotificationPermission = async () => {
    const permission = await Notification.requestPermission();
    setNotifPermission(permission);
    if (permission === 'granted') {
      new Notification("B&B Dost", {
        body: "Notifications are now enabled!",
        icon: "https://picsum.photos/seed/bb-icon/192/192"
      });
    }
  };

  const bonusProgress = ((profile?.points || 0) % 3000) / 3000 * 100;

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-24">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm border-b border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
        
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <div className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                isOnline ? "bg-green-500" : "bg-red-500"
              )} />
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{isOnline ? t.onlineMode : t.offlineMode}</p>
            </div>
            <h1 className="text-2xl font-black text-gray-900">{profile.name}</h1>
            <div className="flex items-center mt-1 text-gray-500">
              <MapPin className="w-3 h-3 mr-1" />
              <span className="text-[10px] font-bold uppercase tracking-tight">{profile.city} • {profile.dealer_id}</span>
            </div>
          </div>
          <button onClick={() => navigate('/profile')} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center hover:bg-gray-100 transition-all border border-gray-100">
            <UserIcon className="text-gray-400 w-6 h-6" />
          </button>
        </div>

        {/* Balance Card */}
        <div className="bg-[#0052CC] p-6 rounded-[32px] text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="relative z-10">
            <p className="text-blue-100 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{t.totalBalance}</p>
            <div className="flex items-baseline space-x-2">
              <h2 className="text-4xl font-black">{(profile.points || 0) + (profile.bonus_points || 0)}</h2>
              <span className="text-blue-200 text-sm font-bold uppercase">Points</span>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between">
              <div>
                <p className="text-blue-200 text-[9px] font-bold uppercase mb-0.5">Bonus</p>
                <p className="font-black text-sm">{profile.bonus_points || 0}</p>
              </div>
              <div className="text-right">
                <p className="text-blue-200 text-[9px] font-bold uppercase mb-0.5">Status</p>
                <p className="font-black text-sm uppercase tracking-tighter">{profile.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 -mt-6 grid grid-cols-3 gap-4 mb-8">
        <button onClick={() => navigate('/scan-coupon')} className="bg-white p-4 rounded-3xl shadow-md border border-gray-50 flex flex-col items-center justify-center space-y-2 active:scale-95 transition-transform">
          <div className="p-3 bg-blue-50 text-[#0052CC] rounded-2xl">
            <QrCode className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-700">Scan QR</span>
        </button>
        <button onClick={() => navigate('/wallet')} className="bg-white p-4 rounded-3xl shadow-md border border-gray-50 flex flex-col items-center justify-center space-y-2 active:scale-95 transition-transform">
          <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-700">Wallet</span>
        </button>
        <button onClick={() => navigate('/history')} className="bg-white p-4 rounded-3xl shadow-md border border-gray-50 flex flex-col items-center justify-center space-y-2 active:scale-95 transition-transform">
          <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl">
            <History className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-700">History</span>
        </button>
      </div>

      <div className="px-6 space-y-6">
        {/* Notification Permission Prompt */}
        {notifPermission !== 'granted' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-orange-50 border border-orange-100 p-4 rounded-3xl flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-xl text-orange-600">
                <Bell className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-bold text-orange-800">{t.enableNotifications}</p>
            </div>
            <button 
              onClick={requestNotificationPermission}
              className="px-4 py-2 bg-orange-600 text-white text-[10px] font-black rounded-xl uppercase shadow-lg shadow-orange-600/20"
            >
              Allow
            </button>
          </motion.div>
        )}

        {/* Bonus Progress */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-black text-gray-900 text-sm uppercase tracking-tight">{t.bonusProgress}</h2>
            <span className="text-[#0052CC] font-black">{Math.floor(bonusProgress)}%</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${bonusProgress}%` }}
              className="h-full bg-gradient-to-r from-[#0052CC] to-blue-400"
            />
          </div>
          <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-wider">{t.bonusRule}</p>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Recent Activity</h3>
            <button onClick={() => navigate('/history')} className="text-[#0052CC] text-[10px] font-black uppercase">View All</button>
          </div>
          
          {recentInst.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl text-center border border-dashed border-gray-200">
              <p className="text-gray-400 text-xs font-bold">No recent installations</p>
            </div>
          ) : (
            recentInst.map(inst => (
              <div key={inst.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "p-2 rounded-2xl",
                    inst.status === 'approved' ? "bg-green-50 text-green-600" : 
                    inst.status === 'pending' ? "bg-orange-50 text-orange-500" : "bg-red-50 text-red-500"
                  )}>
                    {inst.status === 'approved' ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-800">{inst.customer_name}</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase">{new Date(inst.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-gray-900">+{inst.points_awarded || 0}</p>
                  <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest">{inst.status}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Promo Banner */}
        <div className="w-full h-32 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center p-6 text-white overflow-hidden relative shadow-xl shadow-blue-900/20">
          <div className="relative z-10">
            <h3 className="font-black text-xl">Special Bonus Offer!</h3>
            <p className="text-blue-100 text-sm">Double points on all fans today.</p>
          </div>
          <div className="absolute right-[-20px] top-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-6 left-6 right-6 bg-white/80 backdrop-blur-xl border border-white/20 h-16 rounded-[24px] shadow-2xl flex items-center justify-around px-4 z-50">
        <button onClick={() => navigate('/dashboard')} className="flex flex-col items-center text-[#0052CC]">
          <Globe className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase mt-1">Home</span>
        </button>
        <button onClick={() => navigate('/scan-coupon')} className="bg-[#0052CC] text-white p-4 rounded-full -mt-12 shadow-xl shadow-blue-500/40 border-4 border-[#F8F9FC]">
          <QrCode className="w-6 h-6" />
        </button>
        <button onClick={() => navigate('/history')} className="flex flex-col items-center text-gray-400">
          <History className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase mt-1">History</span>
        </button>
      </div>
    </div>
  );
};

const ProfileScreen = () => {
  const { t, lang, setLang } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-gray-900">{t.profile}</h1>
        <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="flex items-center space-x-2 bg-gray-100 px-4 py-2 rounded-xl">
          <Globe className="w-4 h-4" />
          <span className="font-bold">{lang === 'en' ? 'اردو' : 'English'}</span>
        </button>
      </div>

      <div className="space-y-4 mb-12">
        {profile?.role === 'admin' && (
          <button 
            onClick={() => navigate('/admin')}
            className="w-full flex items-center justify-center space-x-2 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/20 mb-4"
          >
            <Settings className="w-5 h-5" />
            <span>Go to Admin Panel</span>
          </button>
        )}
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.fullName}</p>
          <p className="font-bold text-gray-900">{profile?.name}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.cnic}</p>
          <p className="font-bold text-gray-900">{profile?.cnic}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.phone}</p>
          <p className="font-bold text-gray-900">{profile?.phone}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.dealerCode}</p>
          <p className="font-bold text-gray-900">{profile?.dealer_id}</p>
        </div>
        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold mb-1">{t.zone}</p>
          <p className="font-bold text-gray-900">{profile?.zone_id}</p>
        </div>
      </div>

      <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 py-4 text-red-600 font-bold border-2 border-red-100 rounded-2xl">
        <LogOut className="w-5 h-5" />
        <span>{t.logout}</span>
      </button>
    </div>
  );
};

// --- Admin Panel ---

const ScanCouponScreen = () => {
  const { t } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const navigate = useNavigate();

  const handleRedeem = async () => {
    if (!code || !profile) return;
    setLoading(true);
    setMessage(null);

    try {
      const q = query(collection(db, 'coupons'), where('code', '==', code.toUpperCase()), where('status', '==', 'active'));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setMessage({ type: 'error', text: 'Invalid or already used coupon code.' });
      } else {
        const couponDoc = snapshot.docs[0];
        const couponData = couponDoc.data() as Coupon;
        
        // Update coupon status
        await updateDoc(doc(db, 'coupons', couponDoc.id), {
          status: 'used',
          used_by: profile.uid,
          used_at: new Date().toISOString()
        });

        // Update user points
        await updateDoc(doc(db, 'users', profile.uid), {
          points: (profile.points || 0) + couponData.points
        });

        setMessage({ type: 'success', text: `Successfully redeemed ${couponData.points} points!` });
        setCode('');
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronRight className="w-6 h-6 rotate-180" />
        </button>
        <h1 className="text-2xl font-black text-gray-900">{t.scanCoupon}</h1>
      </div>

      <div className="bg-blue-50 p-8 rounded-[2.5rem] border-2 border-dashed border-blue-200 flex flex-col items-center justify-center mb-8">
        <QrCode className="w-20 h-20 text-[#0052CC] mb-4" />
        <p className="text-sm text-blue-600 font-bold text-center">Scan the QR code on the fan box or enter the code manually below.</p>
      </div>

      <div className="space-y-6">
        <Input 
          label="Coupon Code" 
          placeholder="ENTER-CODE-HERE" 
          value={code} 
          onChange={(e) => setCode(e.target.value.toUpperCase())} 
        />
        
        {message && (
          <div className={cn(
            "p-4 rounded-xl text-sm font-bold flex items-center space-x-3",
            message.type === 'success' ? "bg-green-50 text-green-600 border border-green-100" : "bg-red-50 text-red-600 border border-red-100"
          )}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{message.text}</span>
          </div>
        )}

        <Button onClick={handleRedeem} disabled={loading || !code}>
          {loading ? 'Processing...' : 'Redeem Points'}
        </Button>
      </div>
    </div>
  );
};

const AddInstallationScreen = () => {
  const { t } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!profile || !customerName || !phone || !address) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'installations'), {
        user_id: profile.uid,
        customer_name: customerName,
        phone,
        address,
        location: { lat: 0, lng: 0 }, // Simulated
        status: 'pending',
        points_awarded: 0,
        created_at: new Date().toISOString()
      });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white p-8 text-center">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Submitted!</h1>
        <p className="text-gray-500">Your installation is pending admin approval. You will receive points once approved.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronRight className="w-6 h-6 rotate-180" />
        </button>
        <h1 className="text-2xl font-black text-gray-900">{t.addInstallation}</h1>
      </div>

      <div className="space-y-6">
        <Input label={t.customerName} value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Enter Customer Name" />
        <Input label={t.phone} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xxxxxxxxx" />
        <Input label={t.address} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full Address" />
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
            <Camera className="w-8 h-8 text-gray-400 mb-2" />
            <span className="text-[10px] font-bold text-gray-500">{t.instPhoto}</span>
          </div>
          <div className="p-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
            <Camera className="w-8 h-8 text-gray-400 mb-2" />
            <span className="text-[10px] font-bold text-gray-500">{t.invPhoto}</span>
          </div>
        </div>

        <Button onClick={handleSubmit} disabled={loading || !customerName || !phone || !address}>
          {loading ? 'Submitting...' : t.submit}
        </Button>
      </div>
    </div>
  );
};

const WalletScreen = () => {
  const { t } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, 'withdrawals'), where('user_id', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Withdrawal)));
    });
    return () => unsubscribe();
  }, [profile]);

  const handleWithdraw = async () => {
    if (!profile || (profile.points || 0) < 3000) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        user_id: profile.uid,
        points: profile.points,
        payment_method: profile.easypaisa ? 'easypaisa' : 'jazzcash',
        payment_number: profile.easypaisa || profile.jazzcash || profile.phone,
        status: 'pending',
        created_at: new Date().toISOString()
      });
      // Reset points locally (admin will approve)
      await updateDoc(doc(db, 'users', profile.uid), { points: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-[#0052CC] p-8 pt-12 rounded-b-[3rem] shadow-xl mb-8">
        <div className="flex items-center space-x-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/20 rounded-full text-white">
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <h1 className="text-2xl font-black text-white">{t.wallet}</h1>
        </div>
        
        <div className="text-center text-white mb-8">
          <p className="text-blue-100 text-sm mb-1">{t.walletPoints}</p>
          <p className="text-5xl font-black">{profile?.points || 0}</p>
        </div>

        <button 
          onClick={handleWithdraw}
          disabled={loading || (profile?.points || 0) < 3000}
          className="w-full py-4 bg-white text-[#0052CC] rounded-2xl font-black shadow-xl disabled:opacity-50"
        >
          {loading ? 'Processing...' : t.withdraw}
        </button>
        <p className="text-center text-blue-100 text-[10px] mt-3">{t.minWithdraw}</p>
      </div>

      <div className="px-6">
        <h2 className="font-black text-gray-900 mb-4">Withdrawal History</h2>
        <div className="space-y-4">
          {withdrawals.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl text-center text-gray-400 font-bold border border-gray-100">
              No withdrawals yet.
            </div>
          ) : withdrawals.map(w => (
            <div key={w.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-900">{w.points} Points</p>
                <p className="text-xs text-gray-500 uppercase">{w.payment_method} • {w.payment_number}</p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                w.status === 'completed' ? "bg-green-100 text-green-700" : 
                w.status === 'pending' ? "bg-orange-100 text-orange-700" : 
                "bg-red-100 text-red-700"
              )}>
                {w.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const HistoryScreen = () => {
  const { t } = useContext(LanguageContext);
  const { profile } = useContext(AuthContext);
  const [installations, setInstallations] = useState<Installation[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, 'installations'), where('user_id', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setInstallations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Installation)));
    });
    return () => unsubscribe();
  }, [profile]);

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-white p-6 pt-12 shadow-sm mb-6">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <h1 className="text-2xl font-black text-gray-900">{t.history}</h1>
        </div>
      </div>

      <div className="px-6 space-y-4">
        {installations.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center text-gray-400 font-bold border border-gray-100">
            No installations found.
          </div>
        ) : installations.map(inst => (
          <div key={inst.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-black text-gray-900">{inst.customer_name}</h3>
                <p className="text-xs text-gray-500">{inst.address}</p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase",
                inst.status === 'approved' ? "bg-green-100 text-green-700" : 
                inst.status === 'pending' ? "bg-orange-100 text-orange-700" : 
                "bg-red-100 text-red-700"
              )}>
                {inst.status}
              </span>
            </div>
            <div className="flex items-center text-xs text-gray-400 font-bold">
              <Clock className="w-3 h-3 mr-1" />
              {new Date(inst.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Admin Panel Components ---

const StatsCard = ({ label, value, change, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-2xl", 
        color === 'blue' ? "bg-blue-50 text-blue-600" :
        color === 'green' ? "bg-green-50 text-green-600" :
        color === 'orange' ? "bg-orange-50 text-orange-600" :
        "bg-purple-50 text-purple-600"
      )}>
        <Icon className="w-6 h-6" />
      </div>
      <span className={cn("text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider",
        change.includes('+') ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
      )}>{change}</span>
    </div>
    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <h3 className="text-3xl font-black text-gray-900 group-hover:text-[#0052CC] transition-colors">{value}</h3>
  </div>
);

const DataTable = ({ headers, children, title, onSearch, onFilter }: any) => (
  <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
      <div>
        <h3 className="font-black text-xl text-gray-900">{title}</h3>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Real-time data management</p>
      </div>
      <div className="flex items-center space-x-3 w-full md:w-auto">
        <div className="relative flex-1 md:w-64">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search records..." 
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
        <button onClick={onFilter} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl border border-gray-100 text-gray-400 transition-all">
          <Filter className="w-5 h-5" />
        </button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50/50">
            {headers.map((h: string, i: number) => (
              <th key={i} className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {children}
        </tbody>
      </table>
    </div>
  </div>
);

const AdminPanel = () => {
  const { profile } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState<'users' | 'installations' | 'withdrawals' | 'dealers' | 'coupons'>('users');
  const [data, setData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [bulkCount, setBulkCount] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Add Dealer Form State
  const [newDealer, setNewDealer] = useState({ name: '', city: '', zone: '', province: '' });
  const [newCoupon, setNewCoupon] = useState({ points: 100 });

  useEffect(() => {
    if (profile?.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = collection(db, activeTab);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData(docs);
      setFilteredData(docs);
      setLoading(false);
    }, (error) => {
      console.error("Admin fetch error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [activeTab, profile]);

  useEffect(() => {
    const filtered = data.filter(item => {
      const searchStr = searchTerm.toLowerCase();
      return (
        (item.name?.toLowerCase().includes(searchStr)) ||
        (item.customer_name?.toLowerCase().includes(searchStr)) ||
        (item.dealer_name?.toLowerCase().includes(searchStr)) ||
        (item.dealer_code?.toLowerCase().includes(searchStr)) ||
        (item.code?.toLowerCase().includes(searchStr)) ||
        (item.phone?.toLowerCase().includes(searchStr)) ||
        (item.cnic?.toLowerCase().includes(searchStr))
      );
    });
    setFilteredData(filtered);
  }, [searchTerm, data]);

  const handleAddDealer = async () => {
    if (!newDealer.name) return;
    try {
      const dealersRef = collection(db, 'dealers');
      const snapshot = await getDocs(dealersRef);
      const count = snapshot.size + 1;
      const code = `DLR-${String(count).padStart(3, '0')}`;

      await addDoc(collection(db, 'dealers'), {
        dealer_name: newDealer.name,
        dealer_code: code,
        province: newDealer.province,
        city: newDealer.city,
        zone: newDealer.zone,
        created_at: new Date().toISOString()
      });
      setShowAddModal(false);
      setNewDealer({ name: '', city: '', zone: '', province: '' });
    } catch (err) { console.error(err); }
  };

  const handleAddCoupon = async () => {
    try {
      const batch = [];
      for (let i = 0; i < bulkCount; i++) {
        const randomCode = `BB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        batch.push(addDoc(collection(db, 'coupons'), {
          code: randomCode,
          points: Number(newCoupon.points),
          status: 'active',
          created_at: new Date().toISOString()
        }));
      }
      await Promise.all(batch);
      setShowAddModal(false);
      setBulkCount(1);
    } catch (err) { console.error(err); }
  };

  const downloadQR = (id: string, fileName: string) => {
    const svg = document.getElementById(id);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = fileName;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const handleStatusUpdate = async (id: string, collectionName: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
      if (collectionName === 'installations' && newStatus === 'approved') {
        const inst = data.find(d => d.id === id);
        if (inst && inst.user_id) {
          const userRef = doc(db, 'users', inst.user_id);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            await updateDoc(userRef, {
              points: (userData.points || 0) + 500
            });
          }
        }
      }
    } catch (err) { console.error("Update error:", err); }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  const getTableConfig = () => {
    switch(activeTab) {
      case 'users': return {
        headers: ['User', 'CNIC / Phone', 'Zone / Dealer', 'Status', 'Actions'],
        renderRow: (item: any) => (
          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
            <td className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-black">
                  {item.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-gray-900">{item.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.role}</p>
                </div>
              </div>
            </td>
            <td className="p-6">
              <p className="text-sm font-bold text-gray-700">{item.cnic}</p>
              <p className="text-xs text-gray-400">{item.phone}</p>
            </td>
            <td className="p-6">
              <p className="text-sm font-bold text-gray-700">{item.zone_id}</p>
              <p className="text-[10px] text-blue-500 font-black uppercase">DLR: {item.dealer_id}</p>
            </td>
            <td className="p-6">
              <span className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                item.status === 'approved' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
              )}>{item.status}</span>
            </td>
            <td className="p-6">
              {item.status === 'pending' && (
                <div className="flex space-x-2">
                  <button onClick={() => handleStatusUpdate(item.id, 'users', 'approved')} className="p-2 bg-green-600 text-white rounded-xl shadow-lg shadow-green-600/20"><CheckCircle className="w-4 h-4" /></button>
                  <button onClick={() => handleStatusUpdate(item.id, 'users', 'rejected')} className="p-2 bg-red-600 text-white rounded-xl shadow-lg shadow-red-600/20"><X className="w-4 h-4" /></button>
                </div>
              )}
            </td>
          </tr>
        )
      };
      case 'installations': return {
        headers: ['Customer', 'Technician', 'Details', 'Status', 'Actions'],
        renderRow: (item: any) => (
          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
            <td className="p-6">
              <p className="font-black text-gray-900">{item.customer_name}</p>
              <p className="text-xs text-gray-400">{item.phone}</p>
            </td>
            <td className="p-6">
              <p className="text-sm font-bold text-gray-700">UID: {item.user_id?.slice(0, 8)}</p>
            </td>
            <td className="p-6">
              <div className="flex space-x-2">
                <div className="px-2 py-1 bg-gray-100 rounded text-[9px] font-black uppercase text-gray-500">Photo</div>
                <div className="px-2 py-1 bg-gray-100 rounded text-[9px] font-black uppercase text-gray-500">Invoice</div>
              </div>
            </td>
            <td className="p-6">
              <span className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                item.status === 'approved' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
              )}>{item.status}</span>
            </td>
            <td className="p-6">
              {item.status === 'pending' && (
                <div className="flex space-x-2">
                  <button onClick={() => handleStatusUpdate(item.id, 'installations', 'approved')} className="p-2 bg-green-600 text-white rounded-xl shadow-lg shadow-green-600/20"><CheckCircle className="w-4 h-4" /></button>
                  <button onClick={() => handleStatusUpdate(item.id, 'installations', 'rejected')} className="p-2 bg-red-600 text-white rounded-xl shadow-lg shadow-red-600/20"><X className="w-4 h-4" /></button>
                </div>
              )}
            </td>
          </tr>
        )
      };
      case 'dealers': return {
        headers: ['Dealer Name', 'Code / QR', 'Location', 'Actions'],
        renderRow: (item: any) => (
          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
            <td className="p-6">
              <p className="font-black text-gray-900">{item.dealer_name}</p>
            </td>
            <td className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-white border border-gray-100 rounded-xl shadow-sm">
                  <QRCodeSVG id={`qr-${item.id}`} value={item.dealer_code} size={48} />
                </div>
                <p className="text-sm font-mono font-black bg-blue-50 text-[#0052CC] px-3 py-1 rounded-lg">{item.dealer_code}</p>
              </div>
            </td>
            <td className="p-6">
              <p className="text-sm font-bold text-gray-700">{item.province}</p>
              <p className="text-xs text-gray-400">{item.city}, {item.zone}</p>
            </td>
            <td className="p-6">
              <button onClick={() => downloadQR(`qr-${item.id}`, `${item.dealer_code}.png`)} className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-all">
                <Download className="w-5 h-5" />
              </button>
            </td>
          </tr>
        )
      };
      case 'coupons': return {
        headers: ['Coupon Code', 'Points', 'Status', 'Actions'],
        renderRow: (item: any) => (
          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
            <td className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-white border border-gray-100 rounded-xl shadow-sm">
                  <QRCodeSVG id={`qr-${item.id}`} value={item.code} size={48} />
                </div>
                <p className="text-sm font-mono font-black text-gray-900">{item.code}</p>
              </div>
            </td>
            <td className="p-6">
              <p className="text-lg font-black text-blue-600">{item.points} <span className="text-[10px] uppercase">pts</span></p>
            </td>
            <td className="p-6">
              <span className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                item.status === 'active' ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
              )}>{item.status}</span>
            </td>
            <td className="p-6">
              <button onClick={() => downloadQR(`qr-${item.id}`, `${item.code}.png`)} className="p-3 bg-gray-50 text-gray-400 rounded-2xl hover:bg-gray-100 transition-all">
                <Download className="w-5 h-5" />
              </button>
            </td>
          </tr>
        )
      };
      default: return { headers: [], renderRow: () => null };
    }
  };

  const config = getTableConfig();

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex w-full">
      {/* Sidebar */}
      <div className="w-72 bg-[#0052CC] text-white p-8 flex flex-col fixed h-full shadow-2xl z-20">
        <div className="flex items-center space-x-4 mb-12">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
            <Globe className="text-[#0052CC] w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter leading-none">B-TECH</h1>
            <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mt-1">Admin Portal</p>
          </div>
        </div>
        
        <nav className="space-y-2 flex-1">
          {[
            { id: 'users', icon: Users, label: 'Technicians' },
            { id: 'installations', icon: CheckCircle, label: 'Installations' },
            { id: 'withdrawals', icon: Wallet, label: 'Withdrawals' },
            { id: 'dealers', icon: QrCode, label: 'Dealers' },
            { id: 'coupons', icon: History, label: 'Coupons' }
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center space-x-4 p-4 rounded-2xl font-black text-sm transition-all relative group",
                activeTab === item.id ? "bg-white text-[#0052CC] shadow-xl" : "hover:bg-white/10 text-blue-100"
              )}
            >
              <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-[#0052CC]" : "text-blue-300 group-hover:text-white")} />
              <span>{item.label}</span>
              {activeTab === item.id && <motion.div layoutId="activeTab" className="absolute right-4 w-1.5 h-1.5 bg-[#0052CC] rounded-full" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center space-x-4 p-4 text-blue-200 hover:text-white font-black text-sm transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 p-12">
        <header className="flex justify-between items-start mb-12">
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tight capitalize">{activeTab}</h2>
            <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Management Dashboard v2.0</p>
          </div>
          <div className="flex items-center space-x-4">
            {(activeTab === 'dealers' || activeTab === 'coupons') && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center space-x-3 px-8 py-4 bg-[#0052CC] text-white rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95"
              >
                <Plus className="w-5 h-5" />
                <span>Add New {activeTab === 'dealers' ? 'Dealer' : 'Coupon'}</span>
              </button>
            )}
            <div className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center space-x-4 px-6 shadow-sm">
              <div className="text-right">
                <p className="font-black text-sm text-gray-900">{profile?.name || 'Admin'}</p>
                <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Super Admin</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-[#0052CC] font-black border border-blue-100">A</div>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-8 mb-12">
          <StatsCard label="Total Users" value="1,482" change="+12.5%" icon={Users} color="blue" />
          <StatsCard label="Pending Apps" value={data.filter(d => d.status === 'pending').length} change="Action Required" icon={Clock} color="orange" />
          <StatsCard label="Total Points" value="1.2M" change="+8.2%" icon={CheckCircle} color="green" />
          <StatsCard label="Active Dealers" value="56" change="Across 4 Zones" icon={QrCode} color="purple" />
        </div>

        {/* Data Table */}
        <DataTable 
          title={`All ${activeTab}`}
          headers={config.headers}
          onSearch={setSearchTerm}
          onFilter={() => {}}
        >
          {loading ? (
            <tr><td colSpan={config.headers.length} className="p-32 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Synchronizing Data...</p>
              </div>
            </td></tr>
          ) : filteredData.length === 0 ? (
            <tr><td colSpan={config.headers.length} className="p-32 text-center">
              <div className="flex flex-col items-center space-y-2">
                <Search className="w-12 h-12 text-gray-100" />
                <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">No records found matching your search</p>
              </div>
            </td></tr>
          ) : filteredData.map(item => config.renderRow(item))}
        </DataTable>

        {/* Add Modal */}
        <AnimatePresence>
          {showAddModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowAddModal(false)}
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-md"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative bg-white w-full max-w-lg rounded-[3rem] p-12 shadow-2xl border border-white/20"
              >
                <div className="mb-10">
                  <h3 className="text-3xl font-black text-gray-900 tracking-tight">Add New {activeTab === 'dealers' ? 'Dealer' : 'Coupon'}</h3>
                  <p className="text-gray-400 font-bold text-xs mt-2 uppercase tracking-widest">Fill in the details below</p>
                </div>

                <div className="space-y-6 mb-12">
                  {activeTab === 'dealers' ? (
                    <>
                      <Input label="Dealer Name" value={newDealer.name} onChange={e => setNewDealer({...newDealer, name: e.target.value})} placeholder="e.g. Ali Electronics" />
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Province" value={newDealer.province} onChange={e => setNewDealer({...newDealer, province: e.target.value})} placeholder="Punjab" />
                        <Input label="City" value={newDealer.city} onChange={e => setNewDealer({...newDealer, city: e.target.value})} placeholder="Lahore" />
                      </div>
                      <Input label="Zone" value={newDealer.zone} onChange={e => setNewDealer({...newDealer, zone: e.target.value})} placeholder="Zone A" />
                    </>
                  ) : (
                    <>
                      <Input label="Points Value" type="number" value={newCoupon.points} onChange={e => setNewCoupon({...newCoupon, points: Number(e.target.value)})} />
                      <Input label="Batch Size" type="number" value={bulkCount} onChange={e => setBulkCount(Number(e.target.value))} min={1} max={50} />
                    </>
                  )}
                </div>

                <div className="flex space-x-4">
                  <button onClick={() => setShowAddModal(false)} className="flex-1 py-5 font-black text-gray-400 hover:text-gray-600 transition-all uppercase text-[10px] tracking-widest">Cancel</button>
                  <Button onClick={activeTab === 'dealers' ? handleAddDealer : handleAddCoupon} className="flex-1 py-5 rounded-[2rem]">Confirm & Save</Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// --- Main App ---

const AppContent = () => {
  const { user, profile, loading } = useContext(AuthContext);
  const { lang, t } = useContext(LanguageContext);
  const location = useLocation();

  if (loading) return <div className="h-screen flex items-center justify-center"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-12 h-12 border-4 border-[#0052CC] border-t-transparent rounded-full" /></div>;

  return (
    <div className={cn(
      "mx-auto min-h-screen shadow-2xl", 
      profile?.role === 'admin' && location.pathname === '/admin' ? "max-w-none w-full" : "max-w-md",
      lang === 'ur' ? "text-right" : "text-left"
    )} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/dealer-scan" element={<DealerScanScreen />} />
        <Route path="/zone-selection" element={<ZoneSelectionScreen />} />
        <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthScreen />} />
        
        {/* Protected Routes */}
        <Route path="/dashboard" element={
          !user ? <Navigate to="/auth" /> : 
          profile?.role === 'admin' ? <Navigate to="/admin" /> :
          profile?.status === 'pending' ? <Navigate to="/pending" /> : 
          <Dashboard />
        } />
        <Route path="/admin" element={
          !user ? <Navigate to="/auth" /> :
          profile?.role !== 'admin' ? <Navigate to="/dashboard" /> :
          <AdminPanel />
        } />
        
        <Route path="/pending" element={profile?.status === 'approved' ? <Navigate to="/dashboard" /> : <PendingApprovalScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="/admin" element={profile?.role === 'admin' ? <AdminPanel /> : <Navigate to="/dashboard" />} />
        
        {/* Placeholder Routes */}
        <Route path="/scan-coupon" element={<ScanCouponScreen />} />
        <Route path="/add-installation" element={<AddInstallationScreen />} />
        <Route path="/wallet" element={<WalletScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
      </Routes>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<'en' | 'ur'>('en');

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (u) {
        unsubscribeProfile = onSnapshot(doc(db, 'users', u.uid), (doc) => {
          setProfile(doc.data() as UserProfile);
          setLoading(false);
        }, (err) => {
          console.error("Profile fetch error:", err);
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
        <Router>
          <AppContent />
        </Router>
      </LanguageContext.Provider>
    </AuthContext.Provider>
  );
}
