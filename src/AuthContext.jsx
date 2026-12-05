import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { ref, onValue, set, update, get } from 'firebase/database';
import { auth, db, googleProvider } from './firebase';

const AuthContext = createContext(null);

export const LOCKED_ADMIN_MOBILE = '7982686843';
export const LOCKED_ADMIN_EMAIL = 'pawan.ydv.starworld@gmail.com';

export function AuthProvider({ children }) {
  const [usersMap, setUsersMap] = useState({});
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem('kb_user_id') || '');
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usersRef = ref(db, 'kb_auth/users');
    const unsubUsers = onValue(usersRef, (snap) => {
      setUsersMap(snap.val() || {});
      setLoading(false);
    });

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const storedId = localStorage.getItem('kb_user_id');
        if (!storedId) {
          setPendingGoogleUser({
            uid: fbUser.uid,
            email: (fbUser.email || '').toLowerCase(),
            displayName: fbUser.displayName || '',
            photoURL: fbUser.photoURL || ''
          });
        }
      }
    });

    return () => {
      unsubUsers();
      unsubAuth();
    };
  }, []);

  const currentUser = currentUserId && usersMap[currentUserId]
    ? { id: currentUserId, ...usersMap[currentUserId] }
    : null;

  const approvedTeachers = Object.entries(usersMap)
    .map(([id, u]) => ({ id, ...u }))
    .filter((u) => u.role === 'teacher' && u.approved && !u.blocked);

  // Step 1 of Sign-Up or 1-Tap Google Login
  const continueWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    const email = (fbUser.email || '').toLowerCase();

    // Check if user already exists by UID or pre-created Email
    const existingEntry = Object.entries(usersMap).find(
      ([id, u]) => id === fbUser.uid || (u.email && u.email.toLowerCase() === email)
    );

    if (existingEntry) {
      const [existingId, existingData] = existingEntry;
      if (existingData.blocked) {
        await signOut(auth);
        throw new Error('Your account has been blocked by the Admin.');
      }
      localStorage.setItem('kb_user_id', existingId);
      setCurrentUserId(existingId);
      setPendingGoogleUser(null);
      return { status: 'logged_in', user: { id: existingId, ...existingData } };
    }

    const pending = {
      uid: fbUser.uid,
      email,
      displayName: fbUser.displayName || '',
      photoURL: fbUser.photoURL || ''
    };
    setPendingGoogleUser(pending);
    return { status: 'needs_registration', googleUser: pending };
  };

  // Step 2 of Sign-Up after Gmail Verification
  const completeRegistration = async ({ fullName, role, className, subject, mobile, password }) => {
    if (!pendingGoogleUser) {
      throw new Error('Please verify your Gmail first.');
    }
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }
    const mobileExists = Object.values(usersMap).some((u) => u.mobile === cleanMobile);
    if (mobileExists) {
      throw new Error('This mobile number is already registered. Please login.');
    }

    const userId = pendingGoogleUser.uid;
    const newUser = {
      fullName: fullName.trim(),
      email: pendingGoogleUser.email,
      role,
      className: role === 'student' ? className.trim() : '',
      subject: role === 'teacher' ? subject.trim() : '',
      mobile: cleanMobile,
      password: password.trim(),
      photoURL: pendingGoogleUser.photoURL || '',
      approved: role === 'student', // Teachers require Admin approval
      blocked: false,
      createdAt: Date.now()
    };

    await set(ref(db, `kb_auth/users/${userId}`), newUser);
    localStorage.setItem('kb_user_id', userId);
    setCurrentUserId(userId);
    setPendingGoogleUser(null);
    return { id: userId, ...newUser };
  };

  // Login using Mobile Number + Password
  const loginWithMobilePassword = async (mobile, password) => {
    const cleanMobile = mobile.replace(/\D/g, '');
    const snap = await get(ref(db, 'kb_auth/users'));
    const allUsers = snap.val() || {};
    const found = Object.entries(allUsers).find(
      ([, u]) => u.mobile === cleanMobile && u.password === password.trim()
    );
    if (!found) {
      throw new Error('Invalid Mobile Number or Password.');
    }
    const [foundId, foundData] = found;
    if (foundData.blocked) {
      throw new Error('Your account has been blocked by the Admin.');
    }
    localStorage.setItem('kb_user_id', foundId);
    setCurrentUserId(foundId);
    setPendingGoogleUser(null);
    return { id: foundId, ...foundData };
  };

  // Update Profile (Name, Class/Subject, Mobile, Photo)
  const updateUserProfile = async (updates) => {
    if (!currentUserId) return;
    await update(ref(db, `kb_auth/users/${currentUserId}`), updates);
  };

  // Change Password (for Teachers / Users)
  const changeUserPassword = async (oldPassword, newPassword) => {
    if (!currentUser) throw new Error('Not logged in.');
    if (currentUser.password !== oldPassword.trim()) {
      throw new Error('Current password is incorrect.');
    }
    if (newPassword.trim().length < 4) {
      throw new Error('New password must be at least 4 characters.');
    }
    await update(ref(db, `kb_auth/users/${currentUserId}`), {
      password: newPassword.trim()
    });
  };

  // Follow / Unfollow a Teacher
  const toggleFollowTeacher = async (teacherId) => {
    if (!currentUserId || !currentUser) return;
    const isFollowing = Boolean(currentUser.following && currentUser.following[teacherId]);
    const updates = {};
    updates[`kb_auth/users/${currentUserId}/following/${teacherId}`] = isFollowing ? null : true;
    updates[`kb_auth/users/${teacherId}/followers/${currentUserId}`] = isFollowing ? null : true;
    await update(ref(db), updates);
  };

  const logoutUser = async () => {
    localStorage.removeItem('kb_user_id');
    setCurrentUserId('');
    setPendingGoogleUser(null);
    try {
      await signOut(auth);
    } catch (_) {}
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        usersMap,
        currentUser,
        approvedTeachers,
        pendingGoogleUser,
        setPendingGoogleUser,
        continueWithGoogle,
        completeRegistration,
        loginWithMobilePassword,
        updateUserProfile,
        changeUserPassword,
        toggleFollowTeacher,
        logoutUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
