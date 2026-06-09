import { all, get, run, deleteById } from '../utils/dbUtils.js';
import { ValidationError, AuthorizationError, NotFoundError } from '../middleware/errorHandler.js';

export async function getAllFarms(req, res, next) {
  try {
    const farms = await all(
      `SELECT farms.*, users.firstName || ' ' || users.lastName AS ownerName
       FROM farms
       LEFT JOIN users ON farms.userId = users.id`
    );

    res.json({ success: true, data: farms });
  } catch (error) {
    next(error);
  }
}

export async function getFarmById(req, res, next) {
  try {
    const { id } = req.params;
    const farm = await get('SELECT * FROM farms WHERE id = ?', [id]);
    if (!farm) {
      throw new NotFoundError('Farm');
    }

    const crops = await all('SELECT * FROM crops WHERE farmId = ?', [id]);

    res.json({ success: true, data: { ...farm, crops } });
  } catch (error) {
    next(error);
  }
}

export async function createFarm(req, res, next) {
  try {
    const { name, location, area, description } = req.body;
    const ownerId = req.user?.id;

    if (!name) {
      throw new ValidationError('Farm name is required');
    }

    const result = await run(
      `INSERT INTO farms (userId, name, location, area, description) VALUES (?, ?, ?, ?, ?)`,
      [ownerId, name, location || null, area || null, description || null]
    );

    res.status(201).json({
      success: true,
      data: {
        id: result.id,
        userId: ownerId,
        name,
        location: location || null,
        area: area || null,
        description: description || null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateFarm(req, res, next) {
  try {
    const { id } = req.params;
    const { name, location, area, description } = req.body;
    const ownerId = req.user?.id;

    const farm = await get('SELECT * FROM farms WHERE id = ?', [id]);
    if (!farm) {
      throw new NotFoundError('Farm');
    }

    if (farm.userId !== ownerId) {
      throw new AuthorizationError('You may only modify your own farms');
    }

    await run(
      `UPDATE farms SET name = ?, location = ?, area = ?, description = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [name || farm.name, location ?? farm.location, area ?? farm.area, description ?? farm.description, id]
    );

    const updatedFarm = await get('SELECT * FROM farms WHERE id = ?', [id]);
    res.json({ success: true, data: updatedFarm });
  } catch (error) {
    next(error);
  }
}

export async function deleteFarm(req, res, next) {
  try {
    const { id } = req.params;
    const ownerId = req.user?.id;

    const farm = await get('SELECT * FROM farms WHERE id = ?', [id]);
    if (!farm) {
      throw new NotFoundError('Farm');
    }

    if (farm.userId !== ownerId) {
      throw new AuthorizationError('You may only delete your own farms');
    }

    await deleteById('farms', id);
    res.json({ success: true, message: 'Farm deleted successfully' });
  } catch (error) {
    next(error);
  }
}
