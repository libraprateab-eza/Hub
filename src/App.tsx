import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from './lib/firebase';
import { collection, query, onSnapshot, doc, deleteDoc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Layout } from './components/Layout';
import { ReportForm } from './components/ReportForm';
import { Dashboard } from './components/Dashboard';
import { AdminLogin } from './components/AdminLogin';

export type View = 'report' | 'dashboard' | 'admin';

export interface Report {
  id: string;
  fullName: string;
  serialNumber: string;
  createdAt: any; // Firestore Timestamp
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>('report');
  const [reports, setReports] = useState<Report[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        // Check if admin
        try {
          const adminDoc = await getDoc(doc(db, 'admins', authUser.uid));
          const isBootstrapAdmin = authUser.email === "libra.prateab@gmail.com";
          setIsAdmin(adminDoc.exists() || isBootstrapAdmin);
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'reports'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      // Sort by date descending
      setReports(data.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB.getTime() - dateA.getTime();
      }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'reports', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reports/${id}`);
    }
  };

  const handleUpdate = async (id: string, fullName: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'reports', id), {
        fullName,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reports/${id}`);
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      setCurrentView={setCurrentView}
      isAdmin={isAdmin}
      user={user}
    >
      {currentView === 'report' && <ReportForm />}
      {currentView === 'dashboard' && (
        <Dashboard 
          reports={reports} 
          isAdmin={isAdmin} 
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}
      {currentView === 'admin' && (
        <AdminLogin 
          user={user} 
          isAdmin={isAdmin} 
          setIsAdmin={setIsAdmin}
        />
      )}
    </Layout>
  );
}
