const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
      match: [
        /^[A-Za-z0-9][A-Za-z0-9 _.-]{0,19}$/,
        'Course ID may contain letters, numbers, spaces, and - _ . (max 20 characters)',
      ],
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [120, 'Course name must be 120 characters or fewer'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  }
);

// Course IDs are unique, ignoring letter case ("cis 3339" duplicates "CIS 3339").
courseSchema.index({ courseId: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

module.exports = mongoose.model('Course', courseSchema);
