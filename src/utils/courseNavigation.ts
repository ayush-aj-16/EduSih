import { Course } from '../types';
import { isValidHttpUrl, OFFICIAL_IGOT_PORTAL_URL } from './urlValidator';

export interface SafeCourseNavigationAction {
  type: 'external' | 'internal' | 'portal_fallback' | 'invalid';
  targetUrl?: string;
  internalPath?: string;
  label: string;
}

/**
 * Determines the safe navigation action according to the strict iGOT Karmayogi integration rules.
 */
export function getSafeCourseAction(course?: Course | null): SafeCourseNavigationAction {
  if (!course) {
    return {
      type: 'invalid',
      internalPath: '/courses/unknown',
      label: 'Course Info Unavailable',
    };
  }

  // 1. IF course.externalUrl exists and is a valid verified URL:
  if (course.isExternal && course.externalUrl && isValidHttpUrl(course.externalUrl)) {
    return {
      type: 'external',
      targetUrl: course.externalUrl,
      label: 'Open on iGOT Karmayogi',
    };
  }

  // 2. IF source is "iGOT" or "iGOT Karmayogi" and no verified external URL is available:
  const isLiveIGOT = course.source === 'iGOT Karmayogi' || course.source === 'iGOT';
  if (isLiveIGOT && (!course.externalUrl || !isValidHttpUrl(course.externalUrl))) {
    return {
      type: 'portal_fallback',
      targetUrl: OFFICIAL_IGOT_PORTAL_URL,
      label: 'Explore on iGOT Karmayogi',
    };
  }

  // 3. IF the course exists only in the local prototype catalogue:
  const courseId = course.id || course._id || course.courseId;
  if (courseId) {
    return {
      type: 'internal',
      internalPath: `/courses/${courseId}`,
      label: 'View Course Details',
    };
  }

  // 4. IF a course ID is invalid or missing:
  return {
    type: 'invalid',
    internalPath: '/courses/unknown',
    label: 'Course Details',
  };
}

/**
 * Safely executes course navigation without breaking or 404ing
 */
export function navigateCourseSafely(
  course: Course | null | undefined,
  navigate: (path: string) => void
): void {
  const action = getSafeCourseAction(course);

  if (action.type === 'external' && action.targetUrl) {
    window.open(action.targetUrl, '_blank', 'noopener,noreferrer');
  } else if (action.type === 'portal_fallback' && action.targetUrl) {
    window.open(action.targetUrl, '_blank', 'noopener,noreferrer');
  } else if (action.type === 'internal' && action.internalPath) {
    navigate(action.internalPath);
  } else {
    // Navigate to course detail page with fallback
    navigate('/courses/unknown');
  }
}
