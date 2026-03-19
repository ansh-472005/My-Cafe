import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  userData: any;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  userData: null,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData(data);
          setIsAdmin(data.role === 'admin' || user.email === 'anshpandey.ayodhya@gmail.com');
        } else {
          // Create user doc if not exists
          const newData = {
            uid: user.uid,
            email: user.email,
            name: user.displayName || 'Customer',
            role: user.email === 'anshpandey.ayodhya@gmail.com' ? 'admin' : 'customer',
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', user.uid), newData);
          setUserData(newData);
          setIsAdmin(newData.role === 'admin');
        }
      } else {
        setUserData(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, userData }}>
      {children}
    </AuthContext.Provider>
  );
};
