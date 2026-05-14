import React from 'react';
import { auth, googleProvider, db } from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ShieldCheck, LogIn, LogOut, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

interface AdminLoginProps {
  user: any;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ user, isAdmin, setIsAdmin }) => {
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const adminDoc = await getDoc(doc(db, 'admins', result.user.uid));
      const isBootstrapAdmin = result.user.email === "libra.prateab@gmail.com";
      
      if (adminDoc.exists() || isBootstrapAdmin) {
        setIsAdmin(true);
        Swal.fire({
          icon: 'success',
          title: 'ยินดีต้อนรับแอดมิน',
          text: `เข้าสู่ระบบด้วย ${result.user.email}`,
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        setIsAdmin(false);
        Swal.fire({
          icon: 'error',
          title: 'สิทธิ์ไม่เพียงพอ',
          text: 'บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบแอดมิน กรุณาติดต่อผู้ดูแลระบบ',
          confirmButtonColor: '#3b82f6'
        });
        // We could sign out if not admin, but keep them logged in as viewer
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Login Failed',
        text: 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง'
      });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    Swal.fire({
      icon: 'info',
      title: 'ออกจากระบบแล้ว',
      timer: 1500,
      showConfirmButton: false
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-md mx-auto">
      <div className={`p-8 text-center text-white ${isAdmin ? 'bg-green-600' : 'bg-primary'}`}>
        <ShieldCheck className="w-16 h-16 mx-auto mb-4" />
        <h2 className="text-3xl font-bold">Admin System</h2>
        <p className="text-blue-100 opacity-80 mt-2">
          {isAdmin ? 'คุณอยู่ในสถานะผู้ดูแลระบบ' : 'กรุณาเข้าสู่ระบบเพื่อจัดการข้อมูล'}
        </p>
      </div>

      <div className="p-8">
        {!user ? (
          <div className="space-y-6">
            <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-lg text-blue-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>ระบบใช้ Google Authentication ในการตรวจสอบสิทธิ์แอดมิน</p>
            </div>
            <button
              onClick={handleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 hover:border-accent hover:bg-gray-50 text-gray-700 font-bold py-3.5 px-6 rounded-xl shadow-sm transition-all transform hover:-translate-y-0.5"
            >
              <LogIn className="w-5 h-5 text-accent" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}`} 
                alt="Profile" 
                className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
              />
              <div className="flex-grow min-w-0">
                <p className="font-bold text-gray-900 truncate">{user.displayName || 'User'}</p>
                <p className="text-sm text-gray-500 truncate">{user.email}</p>
              </div>
            </div>

            {isAdmin ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-medium flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <span>เปิดใช้งานสิทธิ์แอดมินแล้ว (CRUD Permissions Enabled)</span>
              </div>
            ) : (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-700 text-sm">
                <p>บัญชีของคุณไม่มีสิทธิ์แอดมิน</p>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 font-bold py-3.5 px-6 rounded-xl transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
