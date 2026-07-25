const Course = require("../models/Course");
const {
  Category,
  Enrollment,
  Review,
  AuditLog,
  Progress,
} = require("../models");
const { getFileUrl } = require("../middleware/upload");

// exports.createCourse = async (req, res) => {
//   try {
//     const data = { ...req.body, createdBy: req.user._id };
//     if (req.files) {
//       if (req.files.thumbnail)
//         data.thumbnail = getFileUrl(req, req.files.thumbnail[0]);
//       if (req.files.banner) data.banner = getFileUrl(req, req.files.banner[0]);
//       if (req.files.coverImage)
//         data.coverImage = getFileUrl(req, req.files.coverImage[0]);
//       if (req.files.promoVideo)
//         data.promoVideo = getFileUrl(req, req.files.promoVideo[0]);
//     }
//     const jsonFields = [
//       "tags",
//       "sections",
//       "learningObjectives",
//       "skillsCovered",
//       "jobRoles",
//       "targetAudience",
//     ];

//     jsonFields.forEach((field) => {
//       if (typeof data[field] === "string") {
//         try {
//           data[field] = JSON.parse(data[field]);
//         } catch (err) {
         
//         }
//       }
//     });

//     const course = await Course.create(data);
//     if (data.category) {
//       await Category.findByIdAndUpdate(data.category, {
//         $inc: { courseCount: 1 },
//       });
//     }

//     await AuditLog.create({
//       userId: req.user._id,
//       action: "create",
//       module: "courses",
//       resourceId: course._id,
//       result: "success",
//       ip: req.ip,
//     });
//     res
//       .status(201)
//       .json({
//         success: true,
//         message: "Course created successfully.",
//         data: course,
//       });



//       console.log("Course created successfully///////////////////////////////////////////")
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };






///updated by sagar
// exports.createCourse = async (req, res) => {
//   try {
//     const data = { ...req.body, createdBy: req.user._id };

//     if (req.files && req.files.length) {
//       const findFile = (name) => req.files.find((f) => f.fieldname === name);

//       const thumbnail = findFile('thumbnail');
//       const banner = findFile('banner');
//       const coverImage = findFile('coverImage');
//       const promoVideo = findFile('promoVideo');

//       if (thumbnail) data.thumbnail = getFileUrl(req, thumbnail);
//       if (banner) data.banner = getFileUrl(req, banner);
//       if (coverImage) data.coverImage = getFileUrl(req, coverImage);
//       if (promoVideo) data.promoVideo = getFileUrl(req, promoVideo);
//     }

//     const jsonFields = [
//       "tags",
//       "sections",
//       "learningObjectives",
//       "skillsCovered",
//       "jobRoles",
//       "targetAudience",
//     ];

//     jsonFields.forEach((field) => {
//       if (typeof data[field] === "string") {
//         try {
//           data[field] = JSON.parse(data[field]);
//         } catch (err) {
//           // ignore
//         }
//       }
//     });

//     // Map lesson-level files (videos[sIdx-mIdx-lIdx], pdfs[...], audios[...], simulations[...])
//     // back into their matching lesson objects inside data.sections
//     if (req.files && req.files.length && Array.isArray(data.sections)) {
//       req.files.forEach((file) => {
//         const match = file.fieldname.match(/^(videos|pdfs|audios|simulations)\[(\d+)-(\d+)-(\d+)\]$/);
//         if (!match) return;
//         const [, type, sIdx, mIdx, lIdx] = match;
//         const lesson = data.sections?.[sIdx]?.modules?.[mIdx]?.lessons?.[lIdx];
//         if (!lesson) return;
//         const url = getFileUrl(req, file);
//         lesson.theoryContent = lesson.theoryContent || {};
//         lesson.practicalContent = lesson.practicalContent || {};
//         if (type === 'videos') lesson.theoryContent.videoUrl = url;
//         if (type === 'pdfs') lesson.theoryContent.pdfUrl = url;
//         if (type === 'audios') lesson.theoryContent.audioUrl = url;
//         if (type === 'simulations') lesson.practicalContent.simUrl = url;
//       });
//     }

//     const course = await Course.create(data);
//     if (data.category) {
//       await Category.findByIdAndUpdate(data.category, {
//         $inc: { courseCount: 1 },
//       });
//     }

//     await AuditLog.create({
//       userId: req.user._id,
//       action: "create",
//       module: "courses",
//       resourceId: course._id,
//       result: "success",
//       ip: req.ip,
//     });

//     console.log("Course created successfully///////////////////////////////////////////");

//     res.status(201).json({
//       success: true,
//       message: "Course created successfully.",
//       data: course,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };




////arvind br
// exports.createCourse = async (req, res) => {
//   try {
//     const data = { ...req.body, createdBy: req.user._id };
//     if (req.files) {
//       if (req.files.thumbnail)
//         data.thumbnail = getFileUrl(req, req.files.thumbnail[0]);
//       if (req.files.banner) data.banner = getFileUrl(req, req.files.banner[0]);
//       if (req.files.coverImage)
//         data.coverImage = getFileUrl(req, req.files.coverImage[0]);
//       if (req.files.promoVideo)
//         data.promoVideo = getFileUrl(req, req.files.promoVideo[0]);
//     }
//     const jsonFields = [
//       "tags",
//       "sections",
//       "learningObjectives",
//       "skillsCovered",
//       "jobRoles",
//       "targetAudience",
//     ];

//     jsonFields.forEach((field) => {
//       if (typeof data[field] === "string") {
//         try {
//           data[field] = JSON.parse(data[field]);
//         } catch (err) {
         
//         }
//       }
//     });
//  console.log(
//   JSON.stringify(
//     data.sections[0].modules[0].lessons[0].practicalContent,
//     null,
//     2
//   )
// );
//     const course = await Course.create(data);
   
//     if (data.category) {
//       await Category.findByIdAndUpdate(data.category, {
//         $inc: { courseCount: 1 },
//       });
//     }

//     await AuditLog.create({
//       userId: req.user._id,
//       action: "create",
//       module: "courses",
//       resourceId: course._id,
//       result: "success",
//       ip: req.ip,
//     });
//     res
//       .status(201)
//       .json({
//         success: true,
//         message: "Course created successfully.",
//         data: course,
//       });



//       console.log("Course created successfully")
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };





// sagar

exports.createCourse = async (req, res) => {
  try {
    const data = { ...req.body, createdBy: req.user._id };

    // ---- Handle named file fields (thumbnail, banner, coverImage, promoVideo) ----
    // Works whether multer gives req.files as an array (upload.any())
    // or as an object keyed by fieldname (upload.fields()).
    const allFiles = Array.isArray(req.files)
      ? req.files
      : req.files
      ? Object.values(req.files).flat()
      : [];

    const findFile = (fieldname) => allFiles.find((f) => f.fieldname === fieldname);

    const thumbnail = findFile('thumbnail');
    const banner = findFile('banner');
    const coverImage = findFile('coverImage');
    const promoVideo = findFile('promoVideo');

    if (thumbnail) data.thumbnail = getFileUrl(req, thumbnail);
    if (banner) data.banner = getFileUrl(req, banner);
    if (coverImage) data.coverImage = getFileUrl(req, coverImage);
    if (promoVideo) data.promoVideo = getFileUrl(req, promoVideo);

    // ---- Parse JSON string fields sent via FormData ----
    const jsonFields = [
      "tags",
      "sections",
      "learningObjectives",
      "skillsCovered",
      "jobRoles",
      "targetAudience",
    ];

    jsonFields.forEach((field) => {
      if (typeof data[field] === "string") {
        try {
          data[field] = JSON.parse(data[field]);
        } catch (err) {
          console.warn(`Failed to parse ${field}:`, err.message);
        }
      }
    });

    // ---- Map lesson-level files (videos[sIdx-mIdx-lIdx], pdfs[...], audios[...], simulations[...]) ----
    // back into their matching lesson objects inside data.sections, replacing
    // the blob: URLs the frontend temporarily set with real, persisted server URLs.
    if (allFiles.length && Array.isArray(data.sections)) {
      allFiles.forEach((file) => {
        const match = file.fieldname.match(
          /^(videos|pdfs|audios|simulations)\[(\d+)-(\d+)-(\d+)\]$/
        );
        if (!match) return;

        const [, type, sIdx, mIdx, lIdx] = match;
        const lesson = data.sections?.[sIdx]?.modules?.[mIdx]?.lessons?.[lIdx];
        if (!lesson) return;

        const url = getFileUrl(req, file);
        lesson.theoryContent = lesson.theoryContent || {};
        lesson.practicalContent = lesson.practicalContent || {};

        if (type === 'videos') lesson.theoryContent.videoUrl = url;
        if (type === 'pdfs') lesson.theoryContent.pdfUrl = url;
        if (type === 'audios') lesson.theoryContent.audioUrl = url;
        if (type === 'simulations') lesson.practicalContent.simUrl = url;
      });
    }

    // Debug log (remove once verified in your env)
    if (data.sections?.[0]?.modules?.[0]?.lessons?.[0]) {
      console.log(
        "First lesson theoryContent/practicalContent after file mapping:",
        JSON.stringify(
          {
            theoryContent: data.sections[0].modules[0].lessons[0].theoryContent,
            practicalContent: data.sections[0].modules[0].lessons[0].practicalContent,
          },
          null,
          2
        )
      );
    }

    const course = await Course.create(data);

    if (data.category) {
      await Category.findByIdAndUpdate(data.category, {
        $inc: { courseCount: 1 },
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      action: "create",
      module: "courses",
      resourceId: course._id,
      result: "success",
      ip: req.ip,
    });

    console.log("Course created successfully:", course._id);

    res.status(201).json({
      success: true,
      message: "Course created successfully.",
      data: course,
    });
  } catch (err) {
    console.error("Create course error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};



exports.getCourses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      difficulty,
      status,
      pricingType,
      sort = "-createdAt",
      isFeatured,
      isTrending,
    } = req.query;
    const query = {};

    if (search)
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (pricingType) query.pricingType = pricingType;
    if (isFeatured === "true") query.isFeatured = true;
    if (isTrending === "true") query.isTrending = true;

    // If not admin, only show published
    if (!req.user || !["super_admin", "sub_admin"].includes(req.user.role)) {
      query.status = "published";
    } else if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate("category", "name slug")
        .populate("instructorId", "firstName lastName avatar")
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Course.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("category", "name slug")
      .populate("instructorId", "firstName lastName avatar bio designation")
      .populate("coInstructors", "firstName lastName avatar")
      .populate("createdBy", "firstName lastName");

    if (!course)
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });

    await Course.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    // Enrollment status if user logged in
    let enrollment = null;
    if (req.user) {
      enrollment = await Enrollment.findOne({
        userId: req.user._id,
        courseId: course._id,
      }).lean();
    }

    const reviews = await Review.find({ courseId: course._id, isPublic: true })
      .populate("userId", "firstName lastName avatar")
      .limit(10)
      .sort("-createdAt");

    res.json({
      success: true,
      data: { ...course.toObject(), enrollment, reviews },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// exports.updateCourse = async (req, res) => {
//   try {
//     const data = { ...req.body };
//     if (req.files) {
//       if (req.files.thumbnail)
//         data.thumbnail = getFileUrl(req, req.files.thumbnail[0]);
//       if (req.files.banner) data.banner = getFileUrl(req, req.files.banner[0]);
//     }
//     const jsonFields = [
//   "tags",
//   "keywords",
//   "learningObjectives",
//   "skillsCovered",
//   "competencies",
//   "outcomes",
//   "careerMapping",
//   "industryAlignment",
//   "jobRoles",
//   "targetAudience",
//   "requiredSkills",
//   "requiredCourses",
//   "certificationsRequired",
//   "departmentRestriction",
//   "locationRestriction",
//   "prerequisites",
//   "skillRequirements",
//   "sections",
//   "coInstructors",
//   "attachments",
//   "customFields",
//   "reviewComments",
//   "metaKeywords",
//   "ipRestriction",
//   "regionRestriction",
//   "emiOptions"
// ];

// jsonFields.forEach((field) => {
//   if (typeof data[field] === "string") {
//     try {
//       data[field] = JSON.parse(data[field]);
//     } catch (err) {
//       console.warn(`Failed to parse ${field}:`, err.message);
//     }
//   }
// });

//     const course = await Course.findByIdAndUpdate(req.params.id, data, {
//       new: true,
//       runValidators: true,
//     });
//     if (!course)
//       return res
//         .status(404)
//         .json({ success: false, message: "Course not found." });

//     await AuditLog.create({
//       userId: req.user._id,
//       action: "update",
//       module: "courses",
//       resourceId: course._id,
//       result: "success",
//       ip: req.ip,
//     });
//     res.json({ success: true, message: "Course updated.", data: course });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



exports.updateCourse = async (req, res) => {
  try {
    const data = { ...req.body };

    // Fields that should never be overwritten via this endpoint
    const readOnlyFields = [
      "__v", "createdAt", "updatedAt", "_id", "slug",
      "createdBy", "enrollmentCount", "completionCount",
      "rating", "ratingCount", "revenue", "viewCount",
    ];
    readOnlyFields.forEach((f) => delete data[f]);

    // IMPORTANT: parse JSON-string fields FIRST.
    // (extractId() below needs real arrays/objects to work on —
    // if this runs after extractId, arrays like coInstructors are
    // still raw strings and get silently skipped)
    const jsonFields = [
      "tags", "keywords", "learningObjectives", "skillsCovered",
      "competencies", "outcomes", "careerMapping", "industryAlignment",
      "jobRoles", "targetAudience", "requiredSkills", "requiredCourses",
      "certificationsRequired", "departmentRestriction", "locationRestriction",
      "prerequisites", "skillRequirements", "sections", "coInstructors",
      "attachments", "customFields", "reviewComments", "metaKeywords",
      "ipRestriction", "regionRestriction", "emiOptions",
    ];

    jsonFields.forEach((field) => {
      if (typeof data[field] === "string") {
        try {
          data[field] = JSON.parse(data[field]);
        } catch (err) {
          console.warn(`Failed to parse ${field}:`, err.message);
        }
      }
    });

    // Extract IDs from populated objects — handles both a real object
    // ({_id: "..."}) and a stringified populated object ('{"_id":"...","firstName":...}')
    const extractId = (value) => {
      if (!value) return value;
      if (typeof value === "string") {
        try {
          const parsed = JSON.parse(value);
          if (parsed && typeof parsed === "object" && parsed._id) return parsed._id;
        } catch (e) {
          // plain ObjectId string, leave as-is
        }
        return value;
      }
      if (typeof value === "object" && value._id) return value._id;
      return value;
    };

    data.instructorId = extractId(data.instructorId);
    data.category = extractId(data.category);
    data.sme = extractId(data.sme);
    data.reviewer = extractId(data.reviewer);
    data.approver = extractId(data.approver);
    data.contentOwner = extractId(data.contentOwner);

    if (Array.isArray(data.coInstructors)) data.coInstructors = data.coInstructors.map(extractId);
    if (Array.isArray(data.prerequisites)) data.prerequisites = data.prerequisites.map(extractId);
    if (Array.isArray(data.requiredCourses)) data.requiredCourses = data.requiredCourses.map(extractId);

    // Handle file uploads
    if (req.files) {
      if (req.files.thumbnail) data.thumbnail = getFileUrl(req, req.files.thumbnail[0]);
      if (req.files.banner) data.banner = getFileUrl(req, req.files.banner[0]);
    }

    const course = await Course.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }

    await AuditLog.create({
      userId: req.user._id,
      action: "update",
      module: "courses",
      resourceId: course._id,
      result: "success",
      ip: req.ip,
    });

    res.json({ success: true, message: "Course updated.", data: course });
  } catch (err) {
    console.error("Update course error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};



exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course)
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    await AuditLog.create({
      userId: req.user._id,
      action: "delete",
      module: "courses",
      resourceId: req.params.id,
      result: "success",
      ip: req.ip,
    });
    res.json({ success: true, message: "Course deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCourseStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const update = { status };
    if (status === "published") update.publishedAt = new Date();
    const course = await Course.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    await AuditLog.create({
      userId: req.user._id,
      action: `status:${status}`,
      module: "courses",
      resourceId: req.params.id,
      result: "success",
      ip: req.ip,
    });
    res.json({ success: true, message: `Course ${status}.`, data: course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;
    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment)
      return res.status(404).json({ success: false, message: "Not enrolled." });

    const progressRecords = await Progress.find({ userId, courseId });
    const course = await Course.findById(courseId).lean();

    res.json({ success: true, data: { enrollment, progressRecords, course } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateLessonProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { completed, timeSpent, watchedPercent, lastWatchPosition, notes } =
      req.body;
    const userId = req.user._id;

    const progressData = {
      userId,
      courseId,
      lessonId,
      timeSpent,
      watchedPercent,
      lastWatchPosition,
      notes,
    };
    if (completed) {
      progressData.completed = true;
      progressData.completedAt = new Date();
    }

    const progress = await Progress.findOneAndUpdate(
      { userId, courseId, lessonId },
      progressData,
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    // Recalculate enrollment progress
    const course = await Course.findById(courseId).lean();
    let totalLessons = 0;
    course.sections?.forEach((s) =>
      s.modules?.forEach((m) => (totalLessons += m.lessons?.length || 0)),
    );
    const completedCount = await Progress.countDocuments({
      userId,
      courseId,
      completed: true,
    });
    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    const updateData = {
      progress: progressPercent,
      lastAccessedAt: new Date(),
      lastLessonId: lessonId,
    };
    if (progressPercent === 100) {
      updateData.status = "completed";
      updateData.completedAt = new Date();
    }
    await Enrollment.findOneAndUpdate(
      { userId, courseId },
      { $addToSet: { lessonsCompleted: lessonId }, ...updateData },
    );

    // Auto-trigger certificate if 100%
    if (progressPercent === 100 && course.certificateEnabled) {
      const certController = require("./certificateController");
      await certController.autoIssueCertificate(userId, courseId);
    }

    res.json({
      success: true,
      data: { progress: progressData, progressPercent },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.submitReview = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const { courseId } = req.params;
    const userId = req.user._id;

    const enrollment = await Enrollment.findOne({
      userId,
      courseId,
      status: "completed",
    });
    if (!enrollment)
      return res
        .status(400)
        .json({ success: false, message: "Complete the course to review." });

    const existingReview = await Review.findOneAndUpdate(
      { userId, courseId },
      { rating, review, isVerified: true },
      { upsert: true, new: true },
    );

    // Update course rating
    const reviews = await Review.find({ courseId });
    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Course.findByIdAndUpdate(courseId, {
      rating: avgRating.toFixed(1),
      ratingCount: reviews.length,
    });

    res.json({
      success: true,
      message: "Review submitted.",
      data: existingReview,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.cloneCourse = async (req, res) => {
  try {
    const source = await Course.findById(req.params.id).lean();
    if (!source)
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    delete source._id;
    source.title = `${source.title} (Copy)`;
    source.status = "draft";
    source.slug = undefined;
    source.courseCode = undefined;
    source.enrollmentCount = 0;
    source.completionCount = 0;
    source.rating = 0;
    source.revenue = 0;
    source.createdBy = req.user._id;
    const cloned = await Course.create(source);
    res
      .status(201)
      .json({ success: true, message: "Course cloned.", data: cloned });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
