
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, BookSummary, CartItem, Creator, PaymentMethod, Review, PaymentRequest } from '../types';
import { TEMPLATES, CREATORS } from '../data/mockData';

import { 
  db, 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updatePassword,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  EmailAuthProvider,
  onSnapshot,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  increment,
  OperationType,
  handleFirestoreError,
  serverTimestamp
} from '../firebase';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  user: User | null;
  login: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, name: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
  
  summaries: BookSummary[];
  addReview: (summaryId: string, review: Review) => void;
  creators: Creator[];
  
  wishlist: string[];
  toggleWishlist: (summaryId: string) => void;
  isInWishlist: (summaryId: string) => boolean;
  
  purchasedSummaries: string[]; // IDs of purchased summaries
  purchaseSummaries: (summaryIds: string[]) => void;

  paymentRequests: PaymentRequest[];
  requestBkashPayment: (summaryIds: string[], amount: number, transactionId: string, senderNumber: string) => Promise<void>;
  approveBkashPayment: (requestId: string) => Promise<void>;
  rejectBkashPayment: (requestId: string) => Promise<void>;

  allUsers: User[];

  following: string[];
  toggleFollow: (creatorId: string) => void;
  isFollowing: (creatorId: string) => boolean;

  paymentMethods: PaymentMethod[];
  addPaymentMethod: (method: PaymentMethod) => void;
  removePaymentMethod: (id: string) => void;

  // Admin Actions
  addSummary: (summary: BookSummary) => void;
  deleteSummary: (id: string) => void;
  updateSummary: (id: string, updatedData: Partial<BookSummary>) => void;
  
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [summaries, setSummaries] = useState<BookSummary[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);

  // Sync with Firebase Auth and Firestore User Profile
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: any) => {
      // Clean up previous profile listener if it exists
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        unsubProfile = onSnapshot(userDocRef, 
          async (snapshot) => {
            if (snapshot.exists()) {
              setUser(snapshot.data() as User);
              setLoading(false);
            } else {
              // Create new profile if it doesn't exist
              const userData: User = {
                id: firebaseUser.uid,
                name: firebaseUser.displayName || 'User',
                email: firebaseUser.email || '',
                role: firebaseUser.email === 'yeamin12345678900@gmail.com' ? 'admin' : 'student',
                avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
                bio: firebaseUser.isAnonymous ? 'Guest user exploring Academy Care.' : 'Academy Care member and avid reader.',
                socialLinks: { website: '', instagram: '', dribbble: '' },
                isAnonymous: firebaseUser.isAnonymous
              };
              try {
                await setDoc(userDocRef, userData);
                setUser(userData);
              } catch (error) {
                console.error("Error creating user profile:", error);
              } finally {
                setLoading(false);
              }
            }
          },
          (error) => {
            console.error("Profile onSnapshot error:", error);
            // Don't show error for permissions if we just signed in
            if (!error.message.includes('insufficient permissions')) {
               // We still want to let the app load even if profile fails
            }
            setLoading(false);
          }
        );
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  // Sync Summaries from Firestore
  useEffect(() => {
    const unsubSummaries = onSnapshot(collection(db, 'bookSummaries'), 
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BookSummary));
        if (items.length > 0) {
          setSummaries(items);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bookSummaries');
      }
    );

    return () => unsubSummaries();
  }, []);

  // Sync Purchases for Current User
  const [purchasedSummaries, setPurchasedSummaries] = useState<string[]>([]);
  useEffect(() => {
    if (!user) {
      setPurchasedSummaries([]);
      return;
    }

    const q = query(collection(db, 'purchases'), where('userId', '==', user.id));
    const unsubPurchases = onSnapshot(q, 
      (snapshot) => {
        const ids = snapshot.docs.map(doc => doc.data().summaryId);
        setPurchasedSummaries(ids);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'purchases');
      }
    );

    return () => unsubPurchases();
  }, [user]);

  // Sync All Users for Admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      setAllUsers([]);
      return;
    }

    const unsubUsers = onSnapshot(collection(db, 'users'), 
      (snapshot) => {
        const users = snapshot.docs.map(doc => doc.data() as User);
        setAllUsers(users);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    );

    return () => unsubUsers();
  }, [user]);

  // Sync Payment Requests
  useEffect(() => {
    if (!user) {
      setPaymentRequests([]);
      return;
    }

    let q;
    if (user.role === 'admin') {
      q = query(collection(db, 'paymentRequests'));
    } else {
      q = query(collection(db, 'paymentRequests'), where('userId', '==', user.id));
    }

    const unsubRequests = onSnapshot(q, 
      (snapshot) => {
        const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PaymentRequest));
        setPaymentRequests(reqs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'paymentRequests');
      }
    );

    return () => unsubRequests();
  }, [user]);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('dm_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [following, setFollowing] = useState<string[]>(() => {
    const saved = localStorage.getItem('dm_following');
    return saved ? JSON.parse(saved) : [];
  });

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() => {
    const saved = localStorage.getItem('dm_payment_methods');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        type: 'Card',
        title: 'Visa •••• 4242',
        subtitle: 'Expires 12/25',
        isDefault: true,
        iconType: 'image',
        iconValue: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAl-9zV61GmOyECwRElXv-nneuZvE8PINHzsiGf5VTrKKGmmE2t9BSVhYhkwG4ixEyUgEkHcWZMa9MY-Q9aLOz8d2D1_gqLdwRLOL7AT_EVCAsW4uufTMLFUEbn9QA_GDz6GmvE67ilC9j5LaqrhYhz0dBLGq3_xs3meUk8ytJ6ofKOVGLqyuUKb8RjyLIcUnID2n-1Z3N3Q5MFDmy27Ij1Q4QOIyQb6oBfY7GOhcuHzcQC7HDPvpzEojgyt-Hmaaiggej1k-3z4lDq'
      }
    ];
  });

  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('dm_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('dm_following', JSON.stringify(following));
  }, [following]);

  useEffect(() => {
    localStorage.setItem('dm_payment_methods', JSON.stringify(paymentMethods));
  }, [paymentMethods]);


  // Actions
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const login = async () => {
    try {
      setLoading(true);
      await signInWithPopup(auth, googleProvider);
      showToast('Logged in successfully');
    } catch (error) {
      console.error('Login Error:', error);
      showToast('Failed to sign in. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      showToast('Logged in successfully');
    } catch (error: any) {
      console.error('Email Login Error:', error);
      let msg = 'লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।';
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') msg = 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।';
      if (error.code === 'auth/user-not-found') msg = 'এই ইমেইল দিয়ে কোনো অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।';
      showToast(msg, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, name: string, password: string) => {
    try {
      setLoading(true);
      const res = await createUserWithEmailAndPassword(auth, email, password);
      // Profile creation is handled by the useEffect onAuthStateChanged
      showToast('Account created successfully');
    } catch (error: any) {
      console.error('Registration Error:', error);
      let msg = 'Failed to create account.';
      if (error.code === 'auth/email-already-in-use') msg = 'Email already in use.';
      showToast(msg, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      showToast('Password reset link sent to your email.');
    } catch (error) {
      console.error('Reset Password Error:', error);
      showToast('Failed to send reset link.', 'error');
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      showToast('You must be logged in to change password.', 'error');
      return;
    }
    try {
      setLoading(true);
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      showToast('Password updated successfully');
    } catch (error: any) {
      console.error('Change Password Error:', error);
      let msg = 'Failed to update password.';
      if (error.code === 'auth/wrong-password') msg = 'Current password is incorrect.';
      showToast(msg, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      // Removed setWishlist([]) and setFollowing([]) to maintain local persistence
      showToast('Logged out successfully', 'info');
    } catch (error) {
      console.error('Logout Error:', error);
      showToast('Error signing out', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (updatedData: Partial<User>) => {
    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.id);
        await updateDoc(userDocRef, updatedData);
        setUser({ ...user, ...updatedData });
        showToast('Profile updated successfully');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.id}`);
      }
    }
  };

  const addReview = async (summaryId: string, review: Review) => {
    try {
      const summaryRef = doc(db, 'bookSummaries', summaryId);
      const summary = summaries.find(s => s.id === summaryId);
      if (summary) {
        const currentReviews = summary.reviews || [];
        const newReviews = [review, ...currentReviews];
        const totalRating = newReviews.reduce((acc, r) => acc + r.rating, 0);
        const newAverage = parseFloat((totalRating / newReviews.length).toFixed(1));
        
        await updateDoc(summaryRef, { 
          reviews: newReviews, 
          rating: newAverage 
        });
        showToast('Review submitted successfully!');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookSummaries/${summaryId}`);
    }
  };

  const toggleWishlist = (summaryId: string) => {
    if (wishlist.includes(summaryId)) {
      setWishlist(wishlist.filter(id => id !== summaryId));
      showToast('Removed from wishlist', 'info');
    } else {
      setWishlist([...wishlist, summaryId]);
      showToast('Added to wishlist');
    }
  };

  const isInWishlist = (summaryId: string) => wishlist.includes(summaryId);

  const purchaseSummaries = async (summaryIds: string[]) => {
    if (!user) {
      showToast('Please login to purchase', 'error');
      return;
    }
    try {
      for (const summaryId of summaryIds) {
        const purchaseId = `${user.id}_${summaryId}`;
        await setDoc(doc(db, 'purchases', purchaseId), {
          userId: user.id,
          summaryId,
          purchaseDate: new Date().toISOString(),
          amount: summaries.find(s => s.id === summaryId)?.price || 0
        });
      }
      showToast(`${summaryIds.length} summaries added to your library!`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'purchases');
    }
  };

  const requestBkashPayment = async (summaryIds: string[], amount: number, transactionId: string, senderNumber: string) => {
    if (!user) return;
    try {
      const requestData: Omit<PaymentRequest, 'id'> = {
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        summaryIds,
        totalAmount: amount,
        paymentMethod: 'bkash',
        transactionId,
        senderNumber,
        status: 'pending',
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'paymentRequests'), requestData);
      showToast('Payment request submitted. Admin will verify it shortly.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'paymentRequests');
    }
  };

  const approveBkashPayment = async (requestId: string) => {
    if (!user || user.role !== 'admin') return;
    try {
      const request = paymentRequests.find(r => r.id === requestId);
      if (!request) return;

      // 1. Mark request as approved
      await updateDoc(doc(db, 'paymentRequests', requestId), {
        status: 'approved',
        updatedAt: serverTimestamp()
      });

      // 2. Grant access to summaries and increment sales
      for (const summaryId of request.summaryIds) {
        const purchaseId = `${request.userId}_${summaryId}`;
        await setDoc(doc(db, 'purchases', purchaseId), {
          userId: request.userId,
          summaryId,
          purchaseDate: new Date().toISOString(),
          amount: summaries.find(s => s.id === summaryId)?.price || 0
        });

        // Increment sales count for real data
        await updateDoc(doc(db, 'bookSummaries', summaryId), {
          sales: increment(1)
        });
      }
      showToast('Payment approved and access granted!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `paymentRequests/${requestId}`);
    }
  };

  const rejectBkashPayment = async (requestId: string) => {
    if (!user || user.role !== 'admin') return;
    try {
      await updateDoc(doc(db, 'paymentRequests', requestId), {
        status: 'rejected',
        updatedAt: serverTimestamp()
      });
      showToast('Payment request rejected', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `paymentRequests/${requestId}`);
    }
  };

  const toggleFollow = (creatorId: string) => {
    if (following.includes(creatorId)) {
      setFollowing(following.filter(id => id !== creatorId));
      showToast('Unfollowed creator', 'info');
    } else {
      setFollowing([...following, creatorId]);
      showToast('Following creator');
    }
  }

  const isFollowing = (creatorId: string) => following.includes(creatorId);

  const addPaymentMethod = (method: PaymentMethod) => {
    if (method.isDefault) {
      // Unset other defaults
      const updated = paymentMethods.map(p => ({ ...p, isDefault: false }));
      setPaymentMethods([...updated, method]);
    } else {
      setPaymentMethods([...paymentMethods, method]);
    }
  };

  const removePaymentMethod = (id: string) => {
    setPaymentMethods(paymentMethods.filter(p => p.id !== id));
    showToast('Payment method removed');
  };

  const deleteSummary = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'bookSummaries', id));
      showToast('Summary deleted successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookSummaries/${id}`);
    }
  };

  const addSummary = async (summary: BookSummary) => {
    try {
      const summaryId = summary.id || Math.random().toString(36).substr(2, 9);
      await setDoc(doc(db, 'bookSummaries', summaryId), { ...summary, id: summaryId });
      showToast('Summary published successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'bookSummaries');
    }
  };

  const updateSummary = async (id: string, updatedData: Partial<BookSummary>) => {
    try {
      await updateDoc(doc(db, 'bookSummaries', id), updatedData);
      showToast('Summary updated successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookSummaries/${id}`);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      login,
      loginWithEmail,
      registerWithEmail,
      resetPassword,
      changePassword,
      logout,
      updateUser,
      summaries,
      addReview,
      creators: CREATORS,
      wishlist,
      toggleWishlist,
      isInWishlist,
      purchasedSummaries,
      purchaseSummaries,
      paymentRequests,
      requestBkashPayment,
      approveBkashPayment,
      rejectBkashPayment,
      allUsers,
      following,
      toggleFollow,
      isFollowing,
      paymentMethods,
      addPaymentMethod,
      removePaymentMethod,
      addSummary,
      deleteSummary,
      updateSummary,
      toasts,
      showToast,
      removeToast,
      loading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
