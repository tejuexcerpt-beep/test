const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: {
    type: String,
    enum: [
      "video",
      "audio",
      "pdf",
      "ppt",
      "doc",
      "html",
      "scorm",
      "xapi",
      "h5p",
      "youtube",
      "vimeo",
      "interactive",
      "quiz",
      "assignment",
      "lab",
      "simulation",
      "discussion",
      "live",
    ],
    default: "video",
  },
  theoryContent: {
    videoUrl: String,
    audioUrl: String,
    pdfUrl: String,
    htmlContent: String,
    externalUrl: String,
    duration: Number,
    transcript: String,
  },
practicalContent: {
  simType: {
    type: String,
    enum: [
      "simulation",
      "virtual-lab",
      "project",
      "assignment",
      "external",
      "spice",
      "fpga",
      "logic",
      "circuit",
      "verilog",
      "pcb",
      "code",
    ],
    default: "simulation",
  },

  practicalUrl: {
    type: String,
    default: "",
  },

  simUrl: {
    type: String,
    default: "",
  },

  simConfig: mongoose.Schema.Types.Mixed,

  labFiles: [
    {
      name: String,
      url: String,
    },
  ],

  instructions: {
    type: String,
    default: "",
  },

  expectedOutput: {
    type: String,
    default: "",
  },
},
  resources: [{ name: String, url: String, type: String }],
  duration: { type: Number, default: 0 },
  isFree: { type: Boolean, default: false },
  isRequired: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  xpPoints: { type: Number, default: 10 },
});

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  order: { type: Number, default: 0 },
  lessons: [lessonSchema],
  type: {
    type: String,
    enum: ["theory", "practical", "mixed"],
    default: "mixed",
  },
  duration: { type: Number, default: 0 },
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  order: { type: Number, default: 0 },
  modules: [moduleSchema],
  type: {
    type: String,
    enum: ["theory", "practical", "mixed"],
    default: "mixed",
  },
});

const courseSchema = new mongoose.Schema(
  {
    // Step 1: Basic Info
    title: { type: String, required: true, trim: true },
    subtitle: String,
    shortDescription: String,
    description: String,
    courseCode: { type: String, unique: true, sparse: true },
    internalRefId: String,
    slug: { type: String, unique: true, sparse: true },
    version: { type: String, default: "1.0" },
    revisionNumber: { type: Number, default: 1 },
    language: { type: String, default: "English" },
    secondaryLanguage: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    subCategory: String,
    tags: [String],
    keywords: [String],
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Beginner",
    },
    courseType: {
      type: String,
      enum: ["self-paced", "instructor-led", "blended", "live"],
      default: "self-paced",
    },
    learningFormat: String,
    learningStyle: String,
    estimatedDuration: { type: Number, default: 0 },
    creditHours: Number,
    ceuCredits: Number,
    cpdCredits: Number,
    passingCriteria: { type: Number, default: 70 },
    status: {
      type: String,
      enum: ["draft", "review", "published", "archived", "scheduled", "hold"],
      default: "draft",
    },
    publishStatus: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "draft",
    },
    visibility: {
      type: String,
      enum: ["public", "private", "invite_only"],
      default: "public",
    },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isRecommended: { type: Boolean, default: false },

    // Step 2: Ownership
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant" },
    department: String,
    businessUnit: String,
    branch: String,
    instructorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    coInstructors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    sme: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    contentOwner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Step 3: Branding
    thumbnail: String,
    banner: String,
    coverImage: String,
    promoVideo: String,
    logo: String,
    themeColor: { type: String, default: "#6366f1" },
    icon: String,
    watermark: String,

    // Step 4: Learning Objectives
    learningObjectives: [String],
    skillsCovered: [String],
    competencies: [String],
    outcomes: [String],
    careerMapping: [String],
    industryAlignment: [String],
    jobRoles: [String],
    bloomsTaxonomyLevel: String,

    // Step 5: Target Audience
    targetAudience: [
      {
        type: String,
        enum: [
          "student",
          "employee",
          "manager",
          "hr",
          "partner",
          "customer",
          "vendor",
          "franchise",
          "university",
          "internal",
          "public",
        ],
      },
    ],

    // Step 6: Eligibility
    minimumQualification: String,
    experienceRequired: Number,
    requiredSkills: [String],
    requiredCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    certificationsRequired: [String],
    requiresManagerApproval: { type: Boolean, default: false },
    requiresHrApproval: { type: Boolean, default: false },
    departmentRestriction: [String],
    locationRestriction: [String],

    // Step 7: Prerequisites
    prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    skillRequirements: [String],
    minimumScore: Number,
    assessmentRequirement: Boolean,
    externalCertification: String,
    manualApproval: { type: Boolean, default: false },

    // Step 8: Course Structure
    sections: [sectionSchema],

    // Step 11: Scheduling
    startDate: Date,
    endDate: Date,
    enrollmentStart: Date,
    enrollmentEnd: Date,
    publishDate: Date,
    archiveDate: Date,
    timezone: { type: String, default: "Asia/Kolkata" },
    scheduledPublishAt: Date,

    // Step 12: Enrollment
    enrollmentType: {
      type: String,
      enum: ["open", "invite", "approval", "auto", "bulk"],
      default: "open",
    },
    maxCapacity: Number,
    waitlistEnabled: { type: Boolean, default: false },
    autoEnroll: { type: Boolean, default: false },

    // Step 13: Pricing
    pricingType: {
      type: String,
      enum: ["free", "paid", "subscription", "lifetime"],
      default: "free",
    },
    price: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },
    discountPercent: Number,
    gstPercent: { type: Number, default: 18 },
    refundPolicy: String,
    licenseCount: Number,
    emiAvailable: { type: Boolean, default: false },
    emiOptions: [{ months: Number, amount: Number }],

    // Step 14: Assessment Config
    quizCount: { type: Number, default: 0 },
    assignmentCount: { type: Number, default: 0 },
    passingMarks: { type: Number, default: 70 },
    attemptLimit: { type: Number, default: 3 },
    randomizeQuestions: { type: Boolean, default: true },
    negativeMarking: { type: Boolean, default: false },
    negativeMarkingValue: { type: Number, default: 0 },
    aiEvaluation: { type: Boolean, default: false },
    manualEvaluation: { type: Boolean, default: false },
    peerReview: { type: Boolean, default: false },

    // Step 15: Certificate
    certificateEnabled: { type: Boolean, default: true },
    certificateTemplate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CertificateTemplate",
    },
    certificateExpiry: Date,
    certificateRenewal: { type: Boolean, default: false },
    badgeEnabled: { type: Boolean, default: false },
    badgeImage: String,
    blockchainCertificate: { type: Boolean, default: false },

    // Step 16: Gamification
    xpPoints: { type: Number, default: 100 },
    coinsReward: { type: Number, default: 10 },
    leaderboardIncluded: { type: Boolean, default: true },
    streakTracking: { type: Boolean, default: true },

    // Step 17: Social
    discussionEnabled: { type: Boolean, default: true },
    commentsEnabled: { type: Boolean, default: true },
    qaEnabled: { type: Boolean, default: true },
    mentorChatEnabled: { type: Boolean, default: true },
    liveChatEnabled: { type: Boolean, default: false },

    // Step 18: Notifications
    emailNotification: { type: Boolean, default: true },
    smsNotification: { type: Boolean, default: false },
    whatsappNotification: { type: Boolean, default: false },
    pushNotification: { type: Boolean, default: true },

    // Step 23: SEO
    seoTitle: String,
    metaDescription: String,
    metaKeywords: [String],
    canonicalUrl: String,
    socialSharingImage: String,

    // Step 24: Security
    drmProtection: { type: Boolean, default: false },
    downloadRestriction: { type: Boolean, default: false },
    screenRecordingProtection: { type: Boolean, default: false },
    watermarkVideos: { type: Boolean, default: false },
    ipRestriction: [String],
    deviceRestriction: Number,
    regionRestriction: [String],

    // Step 27: Attachments
    attachments: [
      {
        name: String,
        url: String,
        type: String,
        size: Number,
      },
    ],

    // Step 28: Custom Fields
    customFields: [{ key: String, value: mongoose.Schema.Types.Mixed }],

    // Analytics
    enrollmentCount: { type: Number, default: 0 },
    completionCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },

    // Tenant
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant" },

    // Workflow
    submittedAt: Date,
    reviewedAt: Date,
    publishedAt: Date,
    reviewComments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        comment: String,
        date: Date,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  },
);

courseSchema.virtual("totalLessons").get(function () {
  return (this.sections || []).reduce((total, section) => {
    return (
      total +
      (section.modules || []).reduce((sum, module) => {
        return sum + (module.lessons || []).length;
      }, 0)
    );
  }, 0);
});

courseSchema.pre("save", function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

module.exports = mongoose.model("Course", courseSchema);
