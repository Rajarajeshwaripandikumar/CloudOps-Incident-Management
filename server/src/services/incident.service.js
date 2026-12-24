import mongoose from 'mongoose';
import Incident, { INCIDENT_PRIORITIES } from '../models/Incident.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

async function ensureActiveUsers(userIds) {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map(String))];
  if (uniqueIds.length === 0) return;

  const foundUsers = await User.find({ _id: { $in: uniqueIds }, isActive: true })
    .select('_id')
    .lean();
  const foundIds = new Set(foundUsers.map((user) => String(user._id)));
  const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

  if (missingIds.length > 0) {
    throw new AppError('Reporter or assigned user does not exist or is inactive.', 422, { userIds: missingIds });
  }
}

const populatedIncident = (query) => query
  .populate('reporter', 'name email')
  .populate('assignedUser', 'name email');

export async function createIncident(fields) {
  await ensureActiveUsers([fields.reporter, fields.assignedUser]);
  const incident = await Incident.create(fields);
  await incident.populate([
    { path: 'reporter', select: 'name email' },
    { path: 'assignedUser', select: 'name email' },
  ]);
  return incident;
}

export async function listIncidents(query) {
  const {
    page,
    limit,
    sortBy,
    sortOrder,
    q,
    ...filters
  } = query;

  const mongoFilter = { ...filters };
  if (q) mongoFilter.$text = { $search: q };

  const direction = sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: direction };
  if (sortBy !== '_id') sort._id = direction;

  const itemsQuery = sortBy === 'priority'
    ? (() => {
      const aggregationFilter = { ...mongoFilter };
      for (const field of ['reporter', 'assignedUser']) {
        if (aggregationFilter[field]) {
          aggregationFilter[field] = new mongoose.Types.ObjectId(aggregationFilter[field]);
        }
      }

      return Incident.aggregate([
        { $match: aggregationFilter },
        {
          $addFields: {
            _prioritySort: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'Critical'] }, then: 4 },
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { _prioritySort: direction, _id: direction } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { _prioritySort: 0 } },
      ]).then((items) => Incident.populate(items, [
        { path: 'reporter', select: 'name email' },
        { path: 'assignedUser', select: 'name email' },
      ]));
    })()
    : populatedIncident(Incident.find(mongoFilter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)).lean();

  const [items, total] = await Promise.all([
    itemsQuery,
    Incident.countDocuments(mongoFilter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getIncidentAnalytics() {
  const now = new Date();
  const todayUtc = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  ));
  const startDate = new Date(todayUtc);
  startDate.setUTCDate(startDate.getUTCDate() - 6);
  const endDate = new Date(todayUtc);
  endDate.setUTCDate(endDate.getUTCDate() + 1);

  const [result = {}] = await Incident.aggregate([
    {
      $facet: {
        total: [{ $count: 'count' }],
        priorities: [
          { $group: { _id: '$priority', count: { $sum: 1 } } },
        ],
        trend: [
          { $match: { createdAt: { $gte: startDate, $lt: endDate } } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: '$createdAt',
                  timezone: 'UTC',
                },
              },
              incidents: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
      },
    },
  ]);

  const priorityCounts = new Map(
    result.priorities.map(({ _id, count }) => [_id, count]),
  );
  const dailyCounts = new Map(
    result.trend.map(({ _id, incidents }) => [_id, incidents]),
  );
  const trend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { date: key, incidents: dailyCounts.get(key) || 0 };
  });

  return {
    total: result.total[0]?.count || 0,
    priorities: INCIDENT_PRIORITIES.map((priority) => ({
      priority,
      count: priorityCounts.get(priority) || 0,
    })),
    trend,
  };
}

export async function getIncident(id) {
  const incident = await populatedIncident(Incident.findById(id)).lean();
  if (!incident) throw new AppError('Incident not found.', 404);
  return incident;
}

export async function updateIncident(id, fields) {
  const userIds = [fields.reporter];
  if (fields.assignedUser !== undefined && fields.assignedUser !== null) {
    userIds.push(fields.assignedUser);
  }
  await ensureActiveUsers(userIds);

  const incident = await populatedIncident(Incident.findByIdAndUpdate(id, fields, {
      returnDocument: 'after',
    runValidators: true,
  })).lean();

  if (!incident) throw new AppError('Incident not found.', 404);
  return incident;
}

export async function deleteIncident(id) {
  const incident = await Incident.findByIdAndDelete(id);
  if (!incident) throw new AppError('Incident not found.', 404);
}
