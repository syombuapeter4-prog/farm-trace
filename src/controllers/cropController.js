import { all, get, run, deleteById } from '../utils/dbUtils.js';
import { ValidationError, AuthorizationError, NotFoundError } from '../middleware/errorHandler.js';

async function verifyFarmOwner(farmId, userId) {
  const farm = await get('SELECT * FROM farms WHERE id = ?', [farmId]);
  if (!farm) {
    throw new NotFoundError('Farm');
  }
  if (farm.userId !== userId) {
    throw new AuthorizationError('You may only manage crops for your own farm');
  }
  return farm;
}

export async function getAllCrops(req, res, next) {
  try {
    const { farmId } = req.query;
    let crops;

    if (farmId) {
      crops = await all('SELECT * FROM crops WHERE farmId = ?', [farmId]);
    } else {
      crops = await all('SELECT * FROM crops');
    }

    res.json({ success: true, data: crops });
  } catch (error) {
    next(error);
  }
}

export async function getCropById(req, res, next) {
  try {
    const { id } = req.params;
    const crop = await get('SELECT * FROM crops WHERE id = ?', [id]);
    if (!crop) {
      throw new NotFoundError('Crop');
    }

    const farm = await get('SELECT id, name, location FROM farms WHERE id = ?', [crop.farmId]);
    res.json({ success: true, data: { ...crop, farm } });
  } catch (error) {
    next(error);
  }
}

export async function createCrop(req, res, next) {
  try {
    const { farmId, name, type, plantingDate, harvestDate, quantity, unit } = req.body;
    const userId = req.user?.id;

    if (!farmId || !name) {
      throw new ValidationError('farmId and name are required');
    }

    await verifyFarmOwner(farmId, userId);

    const result = await run(
      `INSERT INTO crops (farmId, name, type, plantingDate, harvestDate, quantity, unit) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [farmId, name, type || null, plantingDate || null, harvestDate || null, quantity || null, unit || null]
    );

    res.status(201).json({
      success: true,
      data: {
        id: result.id,
        farmId,
        name,
        type: type || null,
        plantingDate: plantingDate || null,
        harvestDate: harvestDate || null,
        quantity: quantity || null,
        unit: unit || null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCrop(req, res, next) {
  try {
    const { id } = req.params;
    const { farmId, name, type, plantingDate, harvestDate, quantity, unit } = req.body;
    const userId = req.user?.id;

    const crop = await get('SELECT * FROM crops WHERE id = ?', [id]);
    if (!crop) {
      throw new NotFoundError('Crop');
    }

    await verifyFarmOwner(crop.farmId, userId);

    const updatedFarmId = farmId || crop.farmId;
    if (farmId) {
      await verifyFarmOwner(farmId, userId);
    }

    await run(
      `UPDATE crops SET farmId = ?, name = ?, type = ?, plantingDate = ?, harvestDate = ?, quantity = ?, unit = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [
        updatedFarmId,
        name || crop.name,
        type ?? crop.type,
        plantingDate ?? crop.plantingDate,
        harvestDate ?? crop.harvestDate,
        quantity ?? crop.quantity,
        unit ?? crop.unit,
        id
      ]
    );

    const updatedCrop = await get('SELECT * FROM crops WHERE id = ?', [id]);
    res.json({ success: true, data: updatedCrop });
  } catch (error) {
    next(error);
  }
}

export async function deleteCrop(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const crop = await get('SELECT * FROM crops WHERE id = ?', [id]);
    if (!crop) {
      throw new NotFoundError('Crop');
    }

    await verifyFarmOwner(crop.farmId, userId);
    await deleteById('crops', id);

    res.json({ success: true, message: 'Crop deleted successfully' });
  } catch (error) {
    next(error);
  }
}
