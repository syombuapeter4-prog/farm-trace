import { all, get, run, deleteById } from '../utils/dbUtils.js';
import { ValidationError, AuthorizationError, NotFoundError } from '../middleware/errorHandler.js';

async function verifyCropOwner(cropId, userId) {
  const crop = await get('SELECT * FROM crops WHERE id = ?', [cropId]);
  if (!crop) {
    throw new NotFoundError('Crop');
  }

  const farm = await get('SELECT * FROM farms WHERE id = ?', [crop.farmId]);
  if (!farm) {
    throw new NotFoundError('Farm');
  }

  if (farm.userId !== userId) {
    throw new AuthorizationError('You may only manage traceability records for your own farm');
  }

  return { crop, farm };
}

export async function getAllTraceRecords(req, res, next) {
  try {
    const { cropId, batchNumber } = req.query;
    const filters = [];
    const params = [];

    if (cropId) {
      filters.push('tr.cropId = ?');
      params.push(cropId);
    }
    if (batchNumber) {
      filters.push('tr.batchNumber = ?');
      params.push(batchNumber);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const records = await all(
      `SELECT tr.*, c.name AS cropName, f.name AS farmName, f.location AS farmLocation
       FROM traceability_records tr
       JOIN crops c ON tr.cropId = c.id
       JOIN farms f ON c.farmId = f.id
       ${whereClause}`,
      params
    );

    res.json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
}

export async function getTraceRecordById(req, res, next) {
  try {
    const { id } = req.params;
    const record = await get(
      `SELECT tr.*, c.name AS cropName, f.name AS farmName, f.location AS farmLocation
       FROM traceability_records tr
       JOIN crops c ON tr.cropId = c.id
       JOIN farms f ON c.farmId = f.id
       WHERE tr.id = ?`,
      [id]
    );

    if (!record) {
      throw new NotFoundError('Traceability record');
    }

    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function getTraceRecordByBatchNumber(req, res, next) {
  try {
    const { batchNumber } = req.params;
    const record = await get(
      `SELECT tr.*, c.name AS cropName, f.name AS farmName, f.location AS farmLocation
       FROM traceability_records tr
       JOIN crops c ON tr.cropId = c.id
       JOIN farms f ON c.farmId = f.id
       WHERE tr.batchNumber = ?`,
      [batchNumber]
    );

    if (!record) {
      throw new NotFoundError('Traceability record');
    }

    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function createTraceRecord(req, res, next) {
  try {
    const { cropId, batchNumber, harvestDate, location, quantity, unit, notes } = req.body;
    const userId = req.user?.id;

    if (!cropId || !batchNumber) {
      throw new ValidationError('cropId and batchNumber are required');
    }

    await verifyCropOwner(cropId, userId);

    const existingBatch = await get('SELECT id FROM traceability_records WHERE batchNumber = ?', [batchNumber]);
    if (existingBatch) {
      throw new ValidationError('Batch number already exists');
    }

    const result = await run(
      `INSERT INTO traceability_records (cropId, batchNumber, harvestDate, location, quantity, unit, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cropId, batchNumber, harvestDate || null, location || null, quantity || null, unit || null, notes || null]
    );

    res.status(201).json({
      success: true,
      data: {
        id: result.id,
        cropId,
        batchNumber,
        harvestDate: harvestDate || null,
        location: location || null,
        quantity: quantity || null,
        unit: unit || null,
        notes: notes || null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTraceRecord(req, res, next) {
  try {
    const { id } = req.params;
    const { cropId, batchNumber, harvestDate, location, quantity, unit, notes } = req.body;
    const userId = req.user?.id;

    const record = await get('SELECT * FROM traceability_records WHERE id = ?', [id]);
    if (!record) {
      throw new NotFoundError('Traceability record');
    }

    await verifyCropOwner(cropId || record.cropId, userId);

    if (batchNumber && batchNumber !== record.batchNumber) {
      const existingBatch = await get('SELECT id FROM traceability_records WHERE batchNumber = ?', [batchNumber]);
      if (existingBatch) {
        throw new ValidationError('Batch number already exists');
      }
    }

    await run(
      `UPDATE traceability_records SET cropId = ?, batchNumber = ?, harvestDate = ?, location = ?, quantity = ?, unit = ?, notes = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [
        cropId || record.cropId,
        batchNumber || record.batchNumber,
        harvestDate ?? record.harvestDate,
        location ?? record.location,
        quantity ?? record.quantity,
        unit ?? record.unit,
        notes ?? record.notes,
        id
      ]
    );

    const updatedRecord = await get('SELECT * FROM traceability_records WHERE id = ?', [id]);
    res.json({ success: true, data: updatedRecord });
  } catch (error) {
    next(error);
  }
}

export async function deleteTraceRecord(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const record = await get('SELECT * FROM traceability_records WHERE id = ?', [id]);
    if (!record) {
      throw new NotFoundError('Traceability record');
    }

    await verifyCropOwner(record.cropId, userId);
    await deleteById('traceability_records', id);

    res.json({ success: true, message: 'Traceability record deleted successfully' });
  } catch (error) {
    next(error);
  }
}
