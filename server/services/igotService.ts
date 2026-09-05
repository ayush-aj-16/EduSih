import axios from 'axios';
import { dbStore, StoreCourse } from '../config/db';

export interface CourseSourceInfo {
  isLive: boolean;
  isFallback: boolean;
  message?: string;
  sourceName: string;
}

export interface IGOTRecommendationResult extends StoreCourse {
  matchScore: number;
  matchReason: string;
  matchedGaps: string[];
}

export const OFFICIAL_IGOT_PORTAL_URL = 'https://igotkarmayogi.gov.in/';
const IGOT_COURSE_PAGE_BASE_URL = 'https://portal.igotkarmayogi.gov.in/app/toc';

/**
 * iGOT course pages use a real Sunbird/iGOT content identifier such as
 * `do_1138234630909542401448`. A local catalogue ID (for example
 * `IGOT-STAT-001`) is only an ID created by this prototype and cannot be
 * converted into an iGOT course URL.
 */
function buildIGOTCourseUrl(contentId?: string | null): string {
  const cleanId = contentId?.trim();
  if (!cleanId || !/^do_\d+$/.test(cleanId)) return '';
  return `${IGOT_COURSE_PAGE_BASE_URL}/${cleanId}/overview?primaryCategory=Course`;
}

/**
 * Allows prototype catalogue records to be linked to their verified iGOT
 * course pages without hard-coding URLs in source. Example:
 * IGOT_COURSE_LINKS_JSON={"IGOT-STAT-001":"https://portal.igotkarmayogi.gov.in/app/toc/do_123.../overview?primaryCategory=Course"}
 */
function getConfiguredCourseLinks(): Record<string, string> {
  const rawLinks = process.env.IGOT_COURSE_LINKS_JSON;
  if (!rawLinks) return {};

  try {
    const parsed = JSON.parse(rawLinks);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([key, value]) => typeof key === 'string' && isValidHttpUrl(typeof value === 'string' ? value : ''))
        .map(([key, value]) => [key.toLowerCase(), (value as string).trim()])
    );
  } catch {
    console.warn('[iGOT Service] IGOT_COURSE_LINKS_JSON is not valid JSON; configured direct links were ignored.');
    return {};
  }
}

function getConfiguredCourseUrl(course: StoreCourse): string {
  const links = getConfiguredCourseLinks();
  const keys = [course.courseId, course.externalCourseId, course.id, course._id];
  for (const key of keys) {
    const url = key ? links[key.toLowerCase()] : undefined;
    if (url) return url;
  }
  return '';
}

// Reusable URL validator
export function isValidHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  if (
    lower.includes('placeholder') ||
    lower.includes('sample') ||
    lower.includes('dummy') ||
    lower.includes('example.com') ||
    lower.includes('/igot-stat-') ||
    lower.includes('/igot-tech-') ||
    lower.includes('/igot-gov-') ||
    lower.includes('/igot-beh-') ||
    lower.includes('${') ||
    lower.includes('{courseid}')
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export class IGOTIntegrationService {
  private apiBaseUrl: string;
  private apiKey: string;
  private isApiEnabled: boolean;
  private cache: StoreCourse[] = [];
  private cacheTime: number = 0;
  private CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

  constructor() {
    this.apiBaseUrl = process.env.IGOT_API_BASE_URL || process.env.IGOT_API_URL || 'https://igotkarmayogi.gov.in/api/v1';
    this.apiKey = process.env.IGOT_API_KEY || '';
    this.isApiEnabled = (process.env.IGOT_API_ENABLED === 'true' || process.env.IGOT_API_ENABLED === '1') && Boolean(this.apiKey && this.apiKey !== 'igot_live_api_key_sample_token');
  }

  // Returns true if Live API mode is enabled and configured with credentials
  isLiveMode(): boolean {
    return this.isApiEnabled;
  }

  // Fetch courses from Live API or Fallback to Demo Catalogue
  async fetchCourses(options?: {
    category?: string;
    query?: string;
    competencyTag?: string;
  }): Promise<{ courses: StoreCourse[]; sourceInfo: CourseSourceInfo }> {
    const category = options?.category;
    const query = options?.query;
    const competencyTag = options?.competencyTag;

    let isLive = false;
    let isFallback = false;
    let fallbackMessage: string | undefined;

    // Check if Live API mode is enabled
    if (this.isApiEnabled) {
      try {
        // Return cached live courses if fresh
        const now = Date.now();
        if (this.cache.length > 0 && now - this.cacheTime < this.CACHE_TTL_MS) {
          const filtered = this.filterCourseList(this.cache, category, query, competencyTag);
          return {
            courses: filtered,
            sourceInfo: {
              isLive: true,
              isFallback: false,
              sourceName: 'iGOT Karmayogi',
            },
          };
        }

        const response = await axios.get(`${this.apiBaseUrl}/courses`, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          params: {
            category: category && category !== 'All' ? category : undefined,
            search: query && query.trim() ? query.trim() : undefined,
          },
          timeout: 4000,
        });

        if (response.data && Array.isArray(response.data.courses) && response.data.courses.length > 0) {
          const liveNormalized: StoreCourse[] = response.data.courses.map((c: any, idx: number) => {
            // Prefer an exact URL supplied by iGOT. If the API supplies only
            // an actual iGOT content ID, build its documented course overview URL.
            const rawUrl = c.externalUrl || c.url || buildIGOTCourseUrl(c.contentId || c.identifier || c.externalCourseId) || '';
            const verifiedUrl = isValidHttpUrl(rawUrl) ? rawUrl : '';
            return {
              _id: c._id || c.id || `igot_live_${idx}`,
              id: c.id || c._id || `igot_live_${idx}`,
              courseId: c.courseId || c.id || `LIVE-${idx}`,
              externalCourseId: c.externalCourseId || c.courseId || '',
              title: c.title || 'Official iGOT Module',
              description: c.description || 'Accredited civil service competency development module.',
              provider: c.provider || 'iGOT Karmayogi Bharat',
              skills: Array.isArray(c.skills) ? c.skills : [],
              competencyTags: Array.isArray(c.competencyTags) ? c.competencyTags : (Array.isArray(c.skills) ? c.skills : []),
              duration: c.duration || '10 Hours',
              difficulty: c.difficulty || c.level || 'Intermediate',
              level: c.level || c.difficulty || 'Intermediate',
              category: c.category || 'Statistical Competencies',
              externalUrl: verifiedUrl,
              source: 'iGOT Karmayogi',
              isExternal: Boolean(verifiedUrl),
              thumbnail: c.thumbnail || '',
              learningObjectives: Array.isArray(c.learningObjectives) ? c.learningObjectives : [],
              lastSyncedAt: new Date().toISOString(),
              rating: Number(c.rating) || 4.7,
              enrolledCount: Number(c.enrolledCount) || 1200,
            };
          });

          this.cache = liveNormalized;
          this.cacheTime = Date.now();

          const filtered = this.filterCourseList(liveNormalized, category, query, competencyTag);
          return {
            courses: filtered,
            sourceInfo: {
              isLive: true,
              isFallback: false,
              sourceName: 'iGOT Karmayogi',
            },
          };
        }
      } catch (err: any) {
        console.warn(`[iGOT Service] Live API request failed or timed out (${err.message}). Automatically falling back to Demo Catalogue.`);
        isFallback = true;
        fallbackMessage = 'Live catalogue is temporarily unavailable. Showing relevant prototype courses.';
      }
    }

    // Demo / Prototype Catalogue Mode
    const localCourses = dbStore.courses.map(course => {
      // A verified mapping is needed because seeded IDs are not real iGOT IDs.
      const externalUrl = getConfiguredCourseUrl(course) || (isValidHttpUrl(course.externalUrl) ? course.externalUrl : '');
      return {
        ...course,
        id: course.id || course._id,
        source: 'Prototype Course Catalogue',
        isExternal: Boolean(externalUrl),
        externalUrl,
      };
    });

    const filtered = this.filterCourseList(localCourses, category, query, competencyTag);

    return {
      courses: filtered,
      sourceInfo: {
        isLive,
        isFallback,
        message: fallbackMessage,
        sourceName: 'Prototype Course Catalogue',
      },
    };
  }

  // Get a single course by id or externalCourseId or courseId
  async getCourseById(id: string): Promise<StoreCourse | null> {
    if (!id || typeof id !== 'string') return null;
    const cleanId = id.trim().toLowerCase();

    // Check cached live courses first if available
    if (this.cache.length > 0) {
      const liveCourse = this.cache.find(
        c =>
          (c._id && c._id.toLowerCase() === cleanId) ||
          (c.id && c.id.toLowerCase() === cleanId) ||
          (c.courseId && c.courseId.toLowerCase() === cleanId) ||
          (c.externalCourseId && c.externalCourseId.toLowerCase() === cleanId)
      );
      if (liveCourse) return liveCourse;
    }

    // Check prototype database
    const localCourse = dbStore.courses.find(
      c =>
        (c._id && c._id.toLowerCase() === cleanId) ||
        (c.id && c.id.toLowerCase() === cleanId) ||
        (c.courseId && c.courseId.toLowerCase() === cleanId) ||
        (c.externalCourseId && c.externalCourseId.toLowerCase() === cleanId)
    );

    if (localCourse) {
      return {
        ...localCourse,
        id: localCourse.id || localCourse._id,
        source: localCourse.source || 'Prototype Course Catalogue',
        isExternal: Boolean(getConfiguredCourseUrl(localCourse) || (localCourse.isExternal && isValidHttpUrl(localCourse.externalUrl))),
        externalUrl: getConfiguredCourseUrl(localCourse) || (isValidHttpUrl(localCourse.externalUrl) ? localCourse.externalUrl : ''),
      };
    }

    return null;
  }

  // Filter helper
  private filterCourseList(
    courses: StoreCourse[],
    category?: string,
    query?: string,
    competencyTag?: string
  ): StoreCourse[] {
    let list = courses;
    if (category && category !== 'All') {
      const cat = category.toLowerCase();
      list = list.filter(c => c.category.toLowerCase().includes(cat));
    }
    if (competencyTag && competencyTag !== 'All') {
      const tag = competencyTag.toLowerCase();
      list = list.filter(
        c =>
          (c.competencyTags && c.competencyTags.some(t => t.toLowerCase() === tag)) ||
          c.skills.some(s => s.toLowerCase() === tag)
      );
    }
    if (query && query.trim() !== '') {
      const q = query.toLowerCase();
      list = list.filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.skills.some(s => s.toLowerCase().includes(q)) ||
          (c.competencyTags && c.competencyTags.some(t => t.toLowerCase().includes(q))) ||
          c.provider.toLowerCase().includes(q)
      );
    }
    return list;
  }

  // AI Personalized Recommendations ranked by skill gap relevance
  async getRecommendations(
    userSkills: Array<{ skillName: string; level: number }>,
    targetRole = 'Senior Statistical Officer (SSO)',
    careerGoals: string[] = [],
    userProfile?: { department?: string; experience?: string }
  ): Promise<{ recommendations: IGOTRecommendationResult[]; sourceInfo: CourseSourceInfo }> {
    const { courses, sourceInfo } = await this.fetchCourses();

    // Map user skill levels
    const skillMap = new Map<string, number>();
    userSkills.forEach(s => skillMap.set(s.skillName.toLowerCase(), s.level));

    const scored: IGOTRecommendationResult[] = courses.map(course => {
      let matchScore = 55;
      const matchedGaps: string[] = [];

      // 1. Skill gap calculation
      course.skills.forEach(skill => {
        const userLevel = skillMap.get(skill.toLowerCase());
        if (userLevel === undefined) {
          // Missing skill - highest recommendation priority
          matchScore += 16;
          matchedGaps.push(`Missing skill: ${skill}`);
        } else if (userLevel < 65) {
          // Weak / gapped skill
          matchScore += 12;
          matchedGaps.push(`Gapped skill: ${skill} (${userLevel}%)`);
        } else if (userLevel < 80) {
          // Room for proficiency elevation
          matchScore += 6;
        }
      });

      // 2. Competency tag alignment
      if (course.competencyTags) {
        course.competencyTags.forEach(tag => {
          if (!course.skills.includes(tag)) {
            const level = skillMap.get(tag.toLowerCase());
            if (level === undefined) {
              matchScore += 8;
              matchedGaps.push(`Target competency: ${tag}`);
            } else if (level < 65) {
              matchScore += 5;
            }
          }
        });
      }

      // 3. Target role bonus
      const roleLower = targetRole.toLowerCase();
      if (roleLower.includes('senior') || roleLower.includes('officer') || roleLower.includes('director')) {
        if (course.difficulty === 'Advanced' || course.difficulty === 'Intermediate') {
          matchScore += 5;
        }
      }

      // 4. Department & Career goal alignment
      if (userProfile?.department) {
        const deptLower = userProfile.department.toLowerCase();
        if (
          (deptLower.includes('national statistical') || deptLower.includes('nso') || deptLower.includes('mospi')) &&
          course.category === 'Statistical Competencies'
        ) {
          matchScore += 6;
        }
      }

      if (careerGoals.some(g => course.description.toLowerCase().includes(g.toLowerCase()) || course.title.toLowerCase().includes(g.toLowerCase()))) {
        matchScore += 8;
      }

      // 5. Bound between 65% and 98%
      const boundedScore = Math.min(Math.max(matchScore, 68), 98);

      const matchReason =
        matchedGaps.length > 0
          ? `Directly targets priority competency areas: ${matchedGaps.slice(0, 2).join(', ')}`
          : `Aligns with national statistical capacity modernization roadmap for ${targetRole}`;

      return {
        ...course,
        matchScore: boundedScore,
        matchReason,
        matchedGaps,
      };
    });

    // Sort descending by match score
    scored.sort((a, b) => b.matchScore - a.matchScore);

    return {
      recommendations: scored,
      sourceInfo,
    };
  }
}

export const igotService = new IGOTIntegrationService();
