import mongoose from 'mongoose';

export const INCIDENT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const INCIDENT_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

const incidentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 200,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 10_000,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
  priority: {
    type: String,
    enum: INCIDENT_PRIORITIES,
    default: 'Medium',
    required: true,
  },
  status: {
    type: String,
    enum: INCIDENT_STATUSES,
    default: 'Open',
    required: true,
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  assignedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
}, {
  timestamps: true,
  versionKey: false,
});

incidentSchema.index({ status: 1, createdAt: -1 });
incidentSchema.index({ priority: 1, createdAt: -1 });
incidentSchema.index({ reporter: 1, createdAt: -1 });
incidentSchema.index({ assignedUser: 1, createdAt: -1 });
incidentSchema.index({ title: 'text', description: 'text', category: 'text' });

const Incident = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);

export default Incident;
