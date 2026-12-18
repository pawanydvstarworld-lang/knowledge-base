import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  ref,
  set,
  get,
  push,
  update,
  onValue,
  serverTimestamp,
  runTransaction
} from 'firebase/database';
import { db, auth, googleProvider } from '../../firebase';

// Sabhi Dream Project data is alag root node me safe rahega (purani worksheets safe rahengi)
const ROOT = 'dreamProject';

// ==========================================
// 0. ROLE / INTENT RESOLVER (STUDIO & LIVE)
// ==========================================
export function resolveTeacherEntry({ user, intent = 'studio', isAdminVerified = false } = {}) {
  const role = String(user?.role || '').toLowerCase();
  const isBlocked = Boolean(user?.blocked);
  const isApprovedTeacher = role === 'teacher' && Boolean(user?.approved) && !isBlocked;
  const isPendingTeacher = role === 'teacher' && !user?.approved && !isBlocked;
  const canAccessTeacherPanel = Boolean(isApprovedTeacher || isAdminVerified);

  if (isBlocked) {
    return { allowed: false, reason: 'blocked', target: 'blocked', section: 'curriculum', badge: 'Blocked' };
  }

  if (intent === 'live') {
    if (canAccessTeacherPanel) {
      return {
        allowed: true,
        reason: isAdminVerified ? 'admin_verified' : 'approved_teacher',
        target: 'teacher_panel',
        section: 'live',
        badge: 'Host / Teach Live'
      };
    }
    return {
      allowed: true,
      reason: isPendingTeacher ? 'pending_teacher_participant' : 'learner_participant',
      target: 'live_room',
      section: 'live',
      badge: 'Participant View'
    };
  }

  if (canAccessTeacherPanel) {
    return {
      allowed: true,
      reason: isAdminVerified ? 'admin_verified' : 'approved_teacher',
      target: 'teacher_panel',
      section: 'curriculum',
      badge: 'Teacher Panel'
    };
  }

  if (isPendingTeacher) {
    return {
      allowed: false,
      reason: 'pending_approval',
      target: 'pending_verification',
      section: 'curriculum',
      badge: 'Pending Approval'
    };
  }

  return { allowed: false, reason: 'role_required', target: 'auth_or_hub', section: 'curriculum', badge: 'Teacher Only' };
}

// ==========================================
// 1. HELPER: AUTO-TAGS & MINOR CHAT SAFETY
// ==========================================
export function extractDerivedTags(title = '', keywords = '', extra = {}) {
  const raw = `${title} ${keywords} ${extra.subject || ''} ${extra.classGrade || ''} ${extra.chapter || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');
  const tokens = raw.split(/\s+/).filter((w) => w.length >= 2);
  return Array.from(new Set(tokens)).slice(0, 25);
}

export function sanitizeChatText(text = '', isMinor = false) {
  let clean = String(text).trim().slice(0, 500);
  clean = clean.replace(/\b\d{10}\b/g, '[Phone Hidden]');
  clean = clean.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[Email Hidden]');
  if (isMinor) {
    clean = clean.replace(/(https?:\/\/|www\.)\S+/gi, '[Link Blocked for Safety]');
  }
  return clean;
}

// ==========================================
// 2. AUTH, USER PROFILE, @USERNAME & MENTOR UNLOCK
// ==========================================
export async function loginWithDreamGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const profile = await syncDreamUser(result.user);
  return { user: result.user, profile };
}

export async function logoutDreamUser() {
  await signOut(auth);
}

export function subscribeDreamAuth(callback) {
  let unsubProfile = null;

  const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
    if (unsubProfile) {
      unsubProfile();
      unsubProfile = null;
    }

    if (!fbUser) {
      callback({ user: null, profile: null });
      return;
    }

    await syncDreamUser(fbUser);
    const userRef = ref(db, `${ROOT}/users/${fbUser.uid}`);
    unsubProfile = onValue(userRef, (snap) => {
      callback({ user: fbUser, profile: snap.val() || null });
    });
  });

  return () => {
    unsubAuth();
    if (unsubProfile) unsubProfile();
  };
}

export async function syncDreamUser(user, extra = {}) {
  if (!user?.uid) return null;
  const userRef = ref(db, `${ROOT}/users/${user.uid}`);
  const snap = await get(userRef);

  if (!snap.exists()) {
    const baseName = (user.displayName || user.email?.split('@')[0] || 'learner')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 14) || 'learner';
    const username = `${baseName}${Math.floor(100 + Math.random() * 900)}`;

    const newProfile = {
      uid: user.uid,
      name: user.displayName || extra.name || 'Student Learner',
      email: user.email || '',
      photoURL: user.photoURL || '',
      username,
      role: 'student',
      mentorTier: 'none',
      isVerifiedEducator: false,
      isMinor: extra.isMinor ?? true,
      routineEnabled: true,
      copyrightStrikes: 0,
      createdAt: Date.now()
    };

    await set(userRef, newProfile);
    await set(ref(db, `${ROOT}/usernames/${username}`), user.uid);
    return newProfile;
  }

  if (Object.keys(extra).length > 0) {
    await update(userRef, extra);
  }
  return { ...snap.val(), ...extra };
}

export async function unlockMentorTier(uid, tier = 'contributor', mentorProfile = {}) {
  if (!uid) throw new Error('Login required');
  if (!['contributor', 'full_mentor'].includes(tier)) {
    throw new Error('Invalid mentor tier');
  }
  await update(ref(db, `${ROOT}/users/${uid}`), {
    mentorTier: tier,
    mentorProfile: {
      bio: mentorProfile.bio || '',
      classGrade: mentorProfile.classGrade || '',
      subjects: mentorProfile.subjects || '',
      skills: mentorProfile.skills || '',
      updatedAt: Date.now()
    }
  });
}

// ==========================================
// 3. CONTENT LIBRARY, UPLOAD & FIRST DISTRIBUTOR
// ==========================================
export async function publishDreamContent(uid, creatorInfo, metadata, assessmentPayload = null) {
  if (!uid) throw new Error('Login required to upload');
  if (!metadata?.title || !metadata?.keywords) {
    throw new Error('Title and Search Keywords are mandatory');
  }

  if (metadata.sha256Hash) {
    const blockedSnap = await get(ref(db, `${ROOT}/governance/copyrightBlocklist/${metadata.sha256Hash}`));
    if (blockedSnap.exists()) {
      throw new Error('This file is blocked due to a verified copyright claim.');
    }
  }

  const contentRef = push(ref(db, `${ROOT}/content`));
  const contentId = contentRef.key;
  const derivedTags = extractDerivedTags(metadata.title, metadata.keywords, metadata);

  const item = {
    id: contentId,
    title: metadata.title.trim(),
    keywords: metadata.keywords.trim(),
    derivedTags,
    contentType: metadata.contentType || 'Notes',
    subject: metadata.subject || '',
    classGrade: metadata.classGrade || '',
    chapter: metadata.chapter || '',
    topic: metadata.topic || '',
    language: metadata.language || 'English',
    board: metadata.board || 'CBSE',
    description: metadata.description || '',
    visibility: metadata.visibility || 'public',
    allowedBatches: metadata.allowedBatches || [],
    status: 'published',
    version: 1,
    originalCreatorId: uid,
    originalCreatorName: creatorInfo?.name || 'Educator',
    isVerifiedEducator: Boolean(creatorInfo?.isVerifiedEducator),
    fileUrl: metadata.fileUrl || '',
    sha256Hash: metadata.sha256Hash || '',
    stats: { views: 0, likes: 0, dislikes: 0, saves: 0, downloads: 0, attempts: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  await set(contentRef, item);

  if (assessmentPayload) {
    await set(ref(db, `${ROOT}/assessments/${contentId}`), {
      contentId,
      ...assessmentPayload,
      updatedAt: Date.now()
    });
  }

  return item;
}

export function subscribePublicLibrary(callback) {
  const contentListRef = ref(db, `${ROOT}/content`);
  return onValue(contentListRef, (snap) => {
    const val = snap.val() || {};
    const list = Object.values(val)
      .filter((item) => item.visibility === 'public' && item.status === 'published')
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  });
}

export async function trackDistributorReach(studentUid, contentId, distributorUid) {
  if (!studentUid || !contentId || !distributorUid || studentUid === distributorUid) return;
  const reachRef = ref(db, `${ROOT}/distributorReach/${studentUid}_${contentId}`);
  await runTransaction(reachRef, (current) => {
    if (current !== null) return current;
    return { studentUid, contentId, firstDistributorId: distributorUid, createdAt: Date.now() };
  });
}

export async function saveToMyLearning(uid, contentId, folderName = 'General') {
  if (!uid) throw new Error('Login required to save');
  const savedRef = ref(db, `${ROOT}/userProgress/${uid}/myLearning/saved/${contentId}`);
  const snap = await get(savedRef);
  if (snap.exists()) return { saved: true };

  await set(savedRef, { contentId, folderName, savedAt: Date.now() });
  await runTransaction(ref(db, `${ROOT}/content/${contentId}/stats/saves`), (c) => (c || 0) + 1);
  return { saved: true };
}

export async function toggleMyLearningSave(uid, contentId, folderName = 'General') {
  if (!uid) throw new Error('Login required to save');
  const savedRef = ref(db, `${ROOT}/userProgress/${uid}/myLearning/saved/${contentId}`);
  const statsSavesRef = ref(db, `${ROOT}/content/${contentId}/stats/saves`);
  const snap = await get(savedRef);

  if (snap.exists()) {
    await set(savedRef, null);
    await runTransaction(statsSavesRef, (c) => Math.max(0, (c || 0) - 1));
    return { saved: false };
  }

  await set(savedRef, { contentId, folderName, savedAt: Date.now() });
  await runTransaction(statsSavesRef, (c) => (c || 0) + 1);
  return { saved: true };
}

// ==========================================
// 4. COURSES / BATCHES & ANNOUNCEMENTS
// ==========================================
export async function createDreamCourse(teacherUid, teacherName, courseData) {
  if (!teacherUid) throw new Error('Login required');
  const courseRef = push(ref(db, `${ROOT}/courses`));
  const course = {
    id: courseRef.key,
    ownerId: teacherUid,
    ownerName: teacherName || 'Teacher',
    title: courseData.title || 'Untitled Batch',
    subject: courseData.subject || '',
    classGrade: courseData.classGrade || '',
    visibility: courseData.visibility || 'public',
    joinMode: courseData.joinMode || 'open',
    starIncludedCategories: { quiz: true, mock: true, worksheet: true },
    createdAt: Date.now()
  };
  await set(courseRef, course);
  return course;
}

export async function joinDreamCourse(courseId, studentUid, studentName, joinMode = 'open') {
  if (!courseId || !studentUid) throw new Error('Login required');
  const status = joinMode === 'open' ? 'approved' : 'pending';
  await set(ref(db, `${ROOT}/courses/${courseId}/roster/${studentUid}`), {
    uid: studentUid,
    name: studentName || 'Student',
    status,
    joinedAt: Date.now()
  });
  return status;
}

export async function postCourseAnnouncement(courseId, teacherUid, rawText) {
  const textOnly = String(rawText || '')
    .replace(/(https?:\/\/|www\.)\S+/gi, '')
    .trim();
  if (!textOnly) throw new Error('Announcement text cannot be empty');

  const annRef = push(ref(db, `${ROOT}/courses/${courseId}/announcements`));
  await set(annRef, {
    id: annRef.key,
    authorId: teacherUid,
    text: textOnly,
    createdAt: Date.now()
  });
}

// ==========================================
// 5. PHASE 12: ACADEMIC STAR RATING ENGINE
// ==========================================
export function percentageToStars(percentage) {
  const p = Number(percentage) || 0;
  if (p <= 0) return 0;
  if (p < 20) return 1.0;
  if (p < 40) return 2.0;
  if (p < 60) return 3.0;
  if (p < 80) return 4.0;
  return 5.0;
}

export function roundToHalfStar(rawAverage) {
  return Math.round((Number(rawAverage) || 0) * 2) / 2;
}

export async function recordAssessmentResult(uid, { assessmentId, subject = 'General', category = 'quiz', percentage = 0, isOfficial = true }) {
  if (!uid || !assessmentId) return null;
  const earnedStars = percentageToStars(percentage);

  const attemptRef = push(ref(db, `${ROOT}/userProgress/${uid}/attempts/${assessmentId}`));
  await set(attemptRef, { subject, category, percentage, earnedStars, isOfficial, completedAt: Date.now() });

  if (!isOfficial) return { earnedStars };

  const progressRef = ref(db, `${ROOT}/userProgress/${uid}`);
  const snap = await get(progressRef);
  const data = snap.val() || {};
  const catStats = data.categoryTotals || {};

  const prevCat = catStats[category] || { sum: 0, count: 0 };
  catStats[category] = { sum: prevCat.sum + earnedStars, count: prevCat.count + 1 };

  const attemptedCategories = ['quiz', 'mock', 'worksheet'].filter((c) => (catStats[c]?.count || 0) > 0);
  const catAverages = {};
  let sumOfCatStars = 0;

  attemptedCategories.forEach((c) => {
    const avg = catStats[c].sum / catStats[c].count;
    catAverages[c] = roundToHalfStar(avg);
    sumOfCatStars += avg;
  });

  const overallStars = attemptedCategories.length > 0
    ? roundToHalfStar(sumOfCatStars / attemptedCategories.length)
    : 0;

  await update(progressRef, {
    categoryTotals: catStats,
    stars: { overall: overallStars, byCategory: catAverages, updatedAt: Date.now() }
  });

  return { earnedStars, overallStars, byCategory: catAverages };
}

// ==========================================
// 6. FLAGSHIP PHASE 9: LIVE ROOM ENGINE
// ==========================================
export async function createLiveRoom(hostUid, hostName, config) {
  if (!hostUid) throw new Error('Login required');
  const roomRef = push(ref(db, `${ROOT}/liveRooms`));
  const roomId = roomRef.key;

  const roomData = {
    meta: {
      roomId,
      hostId: hostUid,
      hostName: hostName || 'Educator',
      title: config.title || 'Live Quiz Session',
      activityId: config.activityId || '',
      accessMode: config.accessMode || 'open',
      courseId: config.courseId || '',
      youtubeUrl: config.youtubeUrl || '',
      showVideo: Boolean(config.youtubeUrl),
      delaySyncSec: Number(config.delaySyncSec || 0),
      leaderboardEnabled: config.leaderboardEnabled !== false,
      chatEnabled: config.chatEnabled !== false,
      createdAt: Date.now()
    },
    state: {
      status: 'waiting',
      pacingMode: config.pacingMode || 'teacher',
      currentQ: 0,
      questionActivatedAt: serverTimestamp(),
      isLocked: false,
      isRevealed: false
    },
    questions: config.questions || [],
    leaderboardSummary: { top10: [], fastestTop3: [], participantCount: 0 }
  };

  await set(roomRef, roomData);
  return roomId;
}

export async function updateLiveRoomStream(roomId, { youtubeUrl, showVideo, delaySyncSec }) {
  const updates = {};
  if (youtubeUrl !== undefined) updates['meta/youtubeUrl'] = youtubeUrl;
  if (showVideo !== undefined) updates['meta/showVideo'] = Boolean(showVideo);
  if (delaySyncSec !== undefined) updates['meta/delaySyncSec'] = Number(delaySyncSec);
  await update(ref(db, `${ROOT}/liveRooms/${roomId}`), updates);
}

export async function pushLiveQuestion(roomId, nextQIndex, options = {}) {
  await update(ref(db, `${ROOT}/liveRooms/${roomId}/state`), {
    status: options.status || 'active',
    currentQ: nextQIndex,
    questionActivatedAt: serverTimestamp(),
    isLocked: Boolean(options.isLocked),
    isRevealed: Boolean(options.isRevealed)
  });
}

export async function submitLiveAnswer(roomId, qIndex, studentUid, studentName, selectedOption, isCorrect, questionActivatedAt) {
  if (!roomId || !studentUid) return;
  const now = Date.now();
  const startMs = typeof questionActivatedAt === 'number' ? questionActivatedAt : now;
  const responseTimeMs = Math.max(150, now - startMs);

  await set(ref(db, `${ROOT}/liveRooms/${roomId}/responses/${qIndex}/${studentUid}`), {
    uid: studentUid,
    name: studentName || 'Student',
    selectedOption,
    isCorrect: Boolean(isCorrect),
    responseTimeMs,
    submittedAt: now
  });

  const scoreRef = ref(db, `${ROOT}/liveRooms/${roomId}/scores/${studentUid}`);
  await runTransaction(scoreRef, (curr) => {
    const prev = curr || { uid: studentUid, name: studentName || 'Student', score: 0, correct: 0, wrong: 0, totalTimeMs: 0 };
    return {
      ...prev,
      name: studentName || prev.name,
      score: prev.score + (isCorrect ? 10 : 0),
      correct: prev.correct + (isCorrect ? 1 : 0),
      wrong: prev.wrong + (isCorrect ? 0 : 1),
      totalTimeMs: prev.totalTimeMs + (isCorrect ? responseTimeMs : 0)
    };
  });

  const [scoresSnap, qRespSnap] = await Promise.all([
    get(ref(db, `${ROOT}/liveRooms/${roomId}/scores`)),
    get(ref(db, `${ROOT}/liveRooms/${roomId}/responses/${qIndex}`))
  ]);

  const allScores = Object.values(scoresSnap.val() || {});
  allScores.sort((a, b) => (b.score - a.score) || (a.totalTimeMs - b.totalTimeMs));

  const qResponses = Object.values(qRespSnap.val() || {})
    .filter((r) => r.isCorrect)
    .sort((a, b) => a.responseTimeMs - b.responseTimeMs)
    .slice(0, 3)
    .map((r) => ({ uid: r.uid, name: r.name, responseTimeMs: r.responseTimeMs }));

  await set(ref(db, `${ROOT}/liveRooms/${roomId}/leaderboardSummary`), {
    top10: allScores.slice(0, 10),
    fastestTop3: qResponses,
    participantCount: allScores.length,
    updatedAt: now
  });
}

export function subscribeLiveRoom(roomId, callback) {
  const roomRef = ref(db, `${ROOT}/liveRooms/${roomId}`);
  return onValue(roomRef, (snap) => {
    callback(snap.val() || null);
  });
}

// ==========================================
// 7. SAFETY REPORTS & ADMIN SUPPORT CHAT
// ==========================================
export async function submitSafetyReport(reporterUid, reportData) {
  const reportRef = push(ref(db, `${ROOT}/governance/reports`));
  const isMinorPriority = Boolean(reportData.involvesMinor);
  await set(reportRef, {
    id: reportRef.key,
    reporterUid: reporterUid || 'guest',
    targetType: reportData.targetType || 'content',
    targetId: reportData.targetId || '',
    category: reportData.category || 'Other',
    details: reportData.details || '',
    status: 'pending',
    priority: isMinorPriority ? 'critical' : (reportData.category === 'Copyright Violation' ? 'high' : 'medium'),
    createdAt: Date.now()
  });
  return reportRef.key;
}

export async function sendAdminSupportMessage(uid, userName, text, senderRole = 'user') {
  if (!uid || !text?.trim()) return;
  const msgRef = push(ref(db, `${ROOT}/governance/supportChats/${uid}/messages`));
  await set(msgRef, {
    id: msgRef.key,
    senderRole,
    senderName: userName || 'User',
    text: text.trim().slice(0, 1000),
    createdAt: Date.now()
  });
  await update(ref(db, `${ROOT}/governance/supportChats/${uid}/meta`), {
    uid,
    userName: userName || 'User',
    status: senderRole === 'admin' ? 'active' : 'pending',
    lastMessageAt: Date.now()
  });
}
