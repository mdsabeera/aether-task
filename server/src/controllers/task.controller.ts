import { Response } from 'express';
import prisma from '../db';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { getIO } from '../socket';

// GET /api/tasks
export const getTasks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { search, status, priority, category, sortBy, sortOrder } = req.query;

    const whereClause: any = {
      userId: req.user.id,
    };

    // Filter by Status
    if (status && status !== 'ALL') {
      whereClause.status = status;
    }

    // Filter by Priority
    if (priority && priority !== 'ALL') {
      whereClause.priority = priority;
    }

    // Filter by Category
    if (category && category !== 'ALL') {
      whereClause.category = category;
    }

    // Text Search (title or description contains query)
    if (search && typeof search === 'string' && search.trim() !== '') {
      whereClause.OR = [
        { title: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    // Sorting
    const orderBy: any = {};
    const order = sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortBy === 'dueDate') {
      // Put null due dates at the end by default
      orderBy.dueDate = order;
    } else if (sortBy === 'title') {
      orderBy.title = order;
    } else {
      // Default: sort by creation time
      orderBy.createdAt = order;
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      orderBy,
    });

    return res.status(200).json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    return res.status(500).json({ message: 'Internal server error fetching tasks' });
  }
};

// POST /api/tasks
export const createTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { title, description, status, priority, category, dueDate } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description ? description.trim() : null,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        category: category || 'Work',
        dueDate: dueDate ? new Date(dueDate) : null,
        userId: req.user.id,
      },
    });

    // Real-time notification: Broadcast the new task to the user's socket room
    try {
      const io = getIO();
      io.to(req.user.id).emit('task:created', task);
    } catch (wsError) {
      console.warn('WebSocket broadcast failed (probably server starting or socket client disconnected)', wsError);
    }

    return res.status(201).json({ task });
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({ message: 'Internal server error creating task' });
  }
};

// PUT /api/tasks/:id
export const updateTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const taskId = req.params.id;
    const { title, description, status, priority, category, dueDate } = req.body;

    // Check if task exists and belongs to the user
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.user.id,
      },
    });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found or access denied' });
    }

    // Prepare update data
    const updateData: any = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (category !== undefined) updateData.category = category;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    // Real-time notification: Broadcast updated task to user's socket room
    try {
      const io = getIO();
      io.to(req.user.id).emit('task:updated', updatedTask);
    } catch (wsError) {
      console.warn('WebSocket broadcast failed:', wsError);
    }

    return res.status(200).json({ task: updatedTask });
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({ message: 'Internal server error updating task' });
  }
};

// DELETE /api/tasks/:id
export const deleteTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const taskId = req.params.id;

    // Check if task exists and belongs to the user
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.user.id,
      },
    });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found or access denied' });
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    // Real-time notification: Broadcast task deletion to user's socket room
    try {
      const io = getIO();
      io.to(req.user.id).emit('task:deleted', { id: taskId });
    } catch (wsError) {
      console.warn('WebSocket broadcast failed:', wsError);
    }

    return res.status(200).json({ message: 'Task deleted successfully', id: taskId });
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({ message: 'Internal server error deleting task' });
  }
};
