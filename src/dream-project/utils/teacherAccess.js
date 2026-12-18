// src/dream-project/utils/teacherAccess.js
// Single entry resolver for Teacher Studio vs. Live Room access gates

export function resolveTeacherEntry({ user, intent = 'studio', isAdminVerified = false }) {
  const role = String(user?.role || '').toLowerCase();
  const isBlocked = Boolean(user?.blocked || user?.isBlocked || user?.status === 'blocked');
  const isApprovedTeacher =
    role === 'teacher' &&
    Boolean(user?.approved ?? user?.isApproved ?? user?.teacherApproved);

  if (isBlocked) {
    return {
      allowed: false,
      target: 'blocked',
      section: 'overview',
      reason: 'blocked'
    };
  }

  const canEnterTeacherStudio = Boolean(isAdminVerified || isApprovedTeacher);

  if (intent === 'studio') {
    if (canEnterTeacherStudio) {
      return {
        allowed: true,
        target: 'teacher_panel',
        section: 'overview',
        reason: isAdminVerified ? 'admin_verified' : 'approved_teacher'
      };
    }
    if (role === 'teacher') {
      return {
        allowed: false,
        target: 'pending_verification',
        section: 'overview',
        reason: 'pending_approval'
      };
    }
    return {
      allowed: false,
      target: 'student_panel',
      section: 'overview',
      reason: 'not_teacher'
    };
  }

  if (intent === 'live') {
    if (canEnterTeacherStudio) {
      return {
        allowed: true,
        target: 'teacher_panel',
        section: 'live',
        reason: isAdminVerified ? 'admin_verified' : 'approved_teacher'
      };
    }
    return {
      allowed: true,
      target: 'live_room',
      section: 'live',
      reason: 'learner_or_guest'
    };
  }

  return {
    allowed: true,
    target: 'student_panel',
    section: 'overview',
    reason: 'default_student'
  };
}
