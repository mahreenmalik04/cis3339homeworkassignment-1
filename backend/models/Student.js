const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      match: [/^[A-Za-z0-9-]{1,20}$/, 'Student ID may contain only letters, numbers, and hyphens'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9+()\-.\s]{7,20}$/, 'Enter a valid phone number, such as 555-123-4567'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'Enter a 5-digit ZIP code, such as 77004'],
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

// Student IDs are unique, ignoring letter case.
studentSchema.index({ studentId: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
studentSchema.index({ name: 1 });

module.exports = mongoose.model('Student', studentSchema);
