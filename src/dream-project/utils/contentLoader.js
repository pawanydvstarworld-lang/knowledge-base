// src/dream-project/utils/contentLoader.js
// Loads structured JSON chapter bundles from content-data/**/**/*.json

const rawModules = import.meta.glob("../../../content-data/**/*.json", {
  eager: true,
});

function extractDefault(mod) {
  if (!mod) return null;
  return mod.default && typeof mod.default === "object" ? mod.default : mod;
}

function groupContentByChapter(modulesMap) {
  const chaptersMap = new Map();

  Object.entries(modulesMap || {}).forEach(([filePath, mod]) => {
    const data = extractDefault(mod);
    if (!data || typeof data !== "object") return;

    // Expected path: .../content-data/<class-slug>/<subject-slug>/<chapter-folder>/<file>.json
    const parts = filePath.split("/");
    const fileName = parts[parts.length - 1] || "";
    const chapterFolder = parts[parts.length - 2] || data.chapterId || "unknown-chapter";
    const subjectSlug = parts[parts.length - 3] || data.subjectId || "general";
    const classSlug = parts[parts.length - 4] || data.classId || "class-9";

    const chapterKey = `${data.classId || classSlug}__${data.subjectId || subjectSlug}__${
      data.chapterId || chapterFolder
    }`;

    if (!chaptersMap.has(chapterKey)) {
      chaptersMap.set(chapterKey, {
        key: chapterKey,
        classId: data.classId || classSlug,
        courseId: data.courseId || `${classSlug}-${subjectSlug}`,
        subjectId: data.subjectId || subjectSlug,
        chapterId: data.chapterId || chapterFolder,
        sequenceOrder: Number(data.sequenceOrder) || 1,
        title: data.title || chapterFolder,
        slug: data.slug || chapterFolder,
        isPublished: data.isPublished !== false,
        accessType: data.accessType || "free",
        price: Number(data.price) || 0,
        topProgressBar: null,
        notes: null,
        copyPenTasks: null,
        worksheet: null,
        doubtSeo: null,
        relatedVideo: null,
      });
    }

    const entry = chaptersMap.get(chapterKey);

    if (typeof data.isPublished === "boolean") {
      entry.isPublished = data.isPublished;
    }
    if (data.accessType) {
      entry.accessType = data.accessType;
    }
    if (data.title && fileName === "chapter.json") {
      entry.title = data.title;
    }
    if (data.slug) {
      entry.slug = data.slug;
    }

    if (fileName === "chapter.json") {
      entry.topProgressBar = data.topProgressBar || null;
      entry.relatedVideo = data.step4_relatedVideoLink || null;
    } else if (fileName === "notes.json") {
      entry.notes = data;
    } else if (fileName === "copy-pen-tasks.json") {
      entry.copyPenTasks = data;
    } else if (fileName === "worksheet.json") {
      entry.worksheet = data;
    } else if (fileName === "doubt-seo.json") {
      entry.doubtSeo = data;
    }
  });

  return Array.from(chaptersMap.values())
    .filter((ch) => ch.isPublished)
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
}

const ALL_PUBLISHED_CHAPTERS = groupContentByChapter(rawModules);

export function getPublishedChapters({ classId, subjectId } = {}) {
  return ALL_PUBLISHED_CHAPTERS.filter((ch) => {
    if (classId && ch.classId !== classId) return false;
    if (subjectId && ch.subjectId !== subjectId) return false;
    return true;
  });
}

export function getChapterById(chapterId) {
  if (!chapterId) return null;
  return ALL_PUBLISHED_CHAPTERS.find((ch) => ch.chapterId === chapterId) || null;
}

export function calculateChapterProgress(chapter, completedMap = {}) {
  if (!chapter || !chapter.chapterId) {
    return { completedCount: 0, totalSteps: 4, percent: 0, nextStepLabel: "Notes & PDF" };
  }

  const prefix = `${chapter.chapterId}:`;
  const steps = [
    { key: "notes", label: "Step 1: Notes & Light PDF", available: Boolean(chapter.notes) },
    {
      key: "copyPen",
      label: "Step 2: Copy-Pen & Daily Task",
      available: Boolean(chapter.copyPenTasks),
    },
    {
      key: "worksheet",
      label: "Step 3: Worksheet & Model Answers",
      available: Boolean(chapter.worksheet),
    },
    {
      key: "video",
      label: "Step 4: Related Video",
      available: Boolean(chapter.relatedVideo?.enabled && chapter.relatedVideo?.youtubeUrl),
    },
  ].filter((s) => s.available);

  const totalSteps = steps.length || 1;
  const completedCount = steps.filter((s) => Boolean(completedMap[`${prefix}${s.key}`])).length;
  const percent = Math.round((completedCount / totalSteps) * 100);
  const nextStep = steps.find((s) => !completedMap[`${prefix}${s.key}`]);

  return {
    completedCount,
    totalSteps,
    percent,
    nextStepLabel: nextStep ? nextStep.label : "Chapter Completed!",
  };
}
