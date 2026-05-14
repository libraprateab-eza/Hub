import React, { useState } from 'react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import Swal from 'sweetalert2';
import { Send, Smartphone } from 'lucide-react';

export const ReportForm: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName.trim() || !serialNumber.trim()) {
      Swal.fire({
        icon: 'error',
        title: 'ผิดพลาด',
        text: 'กรุณากรอกข้อมูลให้ครบถ้วน',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    const cleanSerial = serialNumber.trim().toUpperCase();

    setIsSubmitting(true);
    try {
      // Check for duplicate serial using doc ID (enforced by rules and logic)
      const docRef = doc(db, 'reports', cleanSerial);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        Swal.fire({
          icon: 'warning',
          title: 'Serial Number ซ้ำ',
          text: 'ข้อมูล serial number นี้มีในระบบอยู่แล้ว',
          confirmButtonColor: '#3b82f6'
        });
        setIsSubmitting(false);
        return;
      }

      await setDoc(docRef, {
        fullName: fullName.trim(),
        serialNumber: cleanSerial,
        createdAt: serverTimestamp()
      });

      Swal.fire({
        icon: 'success',
        title: 'บันทึกสำเร็จ',
        text: 'ข้อมูลของคุณถูกบันทึกเรียบร้อยแล้ว',
        timer: 2000,
        showConfirmButton: false
      });

      // Reset form
      setFullName('');
      setSerialNumber('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reports/${cleanSerial}`);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง',
        confirmButtonColor: '#3b82f6'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-primary p-6 text-white text-center">
        <Smartphone className="w-12 h-12 mx-auto mb-2 opacity-90" />
        <h2 className="text-2xl font-bold">บันทึกข้อมูล iPad Hub</h2>
        <p className="text-blue-100 opacity-80 text-sm mt-1">กรอกข้อมูล Serial Number ที่พบปัญหา</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ชื่อ-สกุล
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isSubmitting}
            placeholder="ระบุชื่อและนามสกุล"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Serial Number
          </label>
          <input
            type="text"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            disabled={isSubmitting}
            placeholder="ระบุ Serial Number"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400 uppercase font-mono"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-accent hover:bg-blue-600 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <Send className="w-5 h-5" />
          )}
          <span>บันทึกข้อมูล</span>
        </button>
      </form>
    </div>
  );
};
