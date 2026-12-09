import { Request, Response, NextFunction } from 'express';
import { query } from '../../shared/config/db';
import { clearPermissionCache } from '../../shared/middleware/auth';
import bcrypt from 'bcryptjs';
import { logAudit } from '../../shared/lib/audit';
import { validateDocument } from '../identity/utils/documentValidation';
import { emitToUser, emitToRole } from '../../shared/lib/realtime';
import { getEmailStatus, sendTestEmail, checkEmailDns } from '../../shared/lib/email';
import { pagination } from './admin.service';
import { usernameExists, getRoleName, findUserById, countActiveAdmins, listRoles as listRolesRow, findRoleById, roleNameExists, findRole, updatePassword, forceLogout, deleteUser as deleteUserRow } from './admin.repository';

export async function getUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { q, role_id, restaurant_id, supplier_id, is_active, page = '1', limit = '20' } = req.query;
    
    let sql = `SELECT u.id, u.username, u.name, u.email, u.phone, u.document_type, u.document_number, u.role_id, 
                      u.restaurant_id, u.branch_id, u.supplier_id, u.is_active, 
                      u.last_login, u.created_at, u.vehicle_type, u.vehicle_plate,
                      r.name AS role_name, r.display_name AS role_label
               FROM users u
               JOIN roles r ON r.id = u.role_id
               WHERE 1=1`;
    const params: unknown[] = [];
    
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND (u.name ILIKE $${params.length} OR u.username ILIKE $${params.length} OR u.email ILIKE $${params.length})`;
    }
    if (role_id) {
      params.push(Number(role_id));
      sql += ` AND u.role_id = $${params.length}`;
    }
    if (restaurant_id) {
      params.push(Number(restaurant_id));
      sql += ` AND u.restaurant_id = $${params.length}`;
    }
    if (supplier_id) {
      params.push(Number(supplier_id));
      sql += ` AND u.supplier_id = $${params.length}`;
    }
    if (is_active !== undefined) {
      params.push(is_active === 'true');
      sql += ` AND u.is_active = $${params.length}`;
    }
    
    // Count total for pagination
    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS t`, params);
    const total = parseInt(countResult.rows[0].count, 10);
    
    // Pagination
    const { page: p, limit: l, offset } = pagination(page, limit);
    sql += ` ORDER BY u.created_at DESC LIMIT ${l} OFFSET ${offset}`;
    
    const result = await query(sql, params);
    
    res.json({
      data: result.rows,
      meta: {
        total,
        page: p,
        limit: l,
        pages: Math.ceil(total / l)
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT u.id, u.username, u.name, u.email, u.phone, u.document_type, u.document_number, u.role_id, 
              u.restaurant_id, u.branch_id, u.supplier_id, u.is_active, 
              u.last_login, u.created_at, u.updated_at, u.vehicle_type, u.vehicle_plate,
              r.name AS role_name, r.display_name AS role_label,
              rest.name AS restaurant_name,
              br.name AS branch_name,
              sup.name AS supplier_name
       FROM users u
       JOIN roles r ON r.id = u.role_id
       LEFT JOIN restaurants rest ON rest.id = u.restaurant_id
       LEFT JOIN branches br ON br.id = u.branch_id
       LEFT JOIN suppliers sup ON sup.id = u.supplier_id
       WHERE u.id = $1`,
      [id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password, name, email, phone, document_type, document_number, role_id, restaurant_id, branch_id, supplier_id, vehicle_type, vehicle_plate } = req.body;
    
    if (!username || !password || !name || !role_id) {
      return res.status(400).json({ error: 'username, password, name y role_id son obligatorios' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseâ”œâ–’a debe tener al menos 8 caracteres' });
    }
    
    const exists = await usernameExists(username.trim());
    if (exists.rowCount) return res.status(409).json({ error: 'El nombre de usuario ya existe' });

    const roleRow = await getRoleName(Number(role_id));
    const roleName = roleRow.rows[0]?.name;
    if (!roleName) return res.status(400).json({ error: 'El role_id proporcionado no existe' });
    if (!['admin', 'verificador', 'tecnico'].includes(roleName)) {
      return res.status(400).json({ error: 'Desde administracion solo se crean roles de plataforma (admin, verificador, tecnico).' });
    }
    const restId = null;
    const branchId = null;
    const supId = null;
    
    let docType: string | null = null;
    let docNumber: string | null = null;
    if (document_number && String(document_number).trim()) {
      const docCheck = validateDocument(document_type ?? 'CC', document_number);
      if (!docCheck.ok || !docCheck.type || !docCheck.normalized) {
        return res.status(400).json({ error: docCheck.reason || 'Documento invÃ¡lido' });
      }
      const dupDoc = await query('SELECT id FROM users WHERE UPPER(document_number) = UPPER($1)', [docCheck.normalized]);
      if (dupDoc.rowCount) return res.status(409).json({ error: 'Ese nÃºmero de documento ya estÃ¡ asociado a otro usuario' });
      docType = docCheck.type;
      docNumber = docCheck.normalized;
    }

    const hash = await bcrypt.hash(String(password), 10);
    
    const result = await query(
      `INSERT INTO users (username, password_hash, name, email, phone, document_type, document_number, role_id, restaurant_id, branch_id, supplier_id, vehicle_type, vehicle_plate)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id, username, name, email, phone, document_type, document_number, role_id, restaurant_id, branch_id, supplier_id, vehicle_type, vehicle_plate, is_active, created_at`,
      [username.trim(), hash, name.trim(), email?.trim() || null, phone?.trim() || null, docType, docNumber, Number(role_id), restId, branchId, supId, vehicle_type || null, vehicle_plate || null]
    );
    
    await logAudit(req, 'create', 'user', result.rows[0].id, null, result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { name, email, phone, document_type, document_number, role_id, restaurant_id, branch_id, supplier_id, vehicle_type, vehicle_plate } = req.body;
    
    const target = await findUserById(id);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    const oldUser = target.rows[0];
    
    // Invariante: un admin no puede quitarse su propio rol
    if (oldUser.id === req.user?.id && oldUser.role_id === 1 && role_id && role_id !== 1) {
      return res.status(403).json({ error: 'No puedes quitarte el rol de administrador a ti mismo' });
    }
    
    const effectiveRoleId = role_id ? Number(role_id) : oldUser.role_id;
    const effectiveRoleRow = await getRoleName(effectiveRoleId);
    const effectiveRoleName = effectiveRoleRow.rows[0]?.name;
    if (!effectiveRoleName) return res.status(400).json({ error: 'El role_id proporcionado no existe' });
    if (effectiveRoleId !== oldUser.role_id && (!['admin', 'verificador', 'tecnico'].includes(effectiveRoleName) || oldUser.restaurant_id || oldUser.supplier_id)) {
      return res.status(400).json({ error: 'No se puede cambiar el rol de usuarios vinculados a un restaurante o proveedor' });
    }
    const restId = oldUser.restaurant_id ?? null;
    const branchId = oldUser.branch_id ?? null;
    const supId = oldUser.supplier_id ?? null;

    let nextDocType: string | null = oldUser.document_type ?? null;
    let nextDocNumber: string | null = oldUser.document_number ?? null;
    if (document_number !== undefined) {
      const rawDoc = String(document_number ?? '').trim();
      if (!rawDoc) {
        nextDocType = null;
        nextDocNumber = null;
      } else {
        const docCheck = validateDocument(document_type ?? nextDocType ?? 'CC', rawDoc);
        if (!docCheck.ok || !docCheck.type || !docCheck.normalized) {
          return res.status(400).json({ error: docCheck.reason || 'Documento invÃ¡lido' });
        }
        const dupDoc = await query(
          'SELECT id FROM users WHERE UPPER(document_number) = UPPER($1) AND id <> $2',
          [docCheck.normalized, id]
        );
        if (dupDoc.rowCount) return res.status(409).json({ error: 'Ese nÃºmero de documento ya estÃ¡ asociado a otro usuario' });
        nextDocType = docCheck.type;
        nextDocNumber = docCheck.normalized;
      }
    }

    const result = await query(
      `UPDATE users 
       SET name = COALESCE($2, name), 
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           document_type = $5,
           document_number = $6,
           role_id = $7,
           restaurant_id = $8,
           branch_id = $9,
           supplier_id = $10,
           vehicle_type = COALESCE($11, vehicle_type),
           vehicle_plate = COALESCE($12, vehicle_plate),
           token_version = CASE WHEN role_id IS DISTINCT FROM $7
                                  OR restaurant_id IS DISTINCT FROM $8
                                  OR supplier_id IS DISTINCT FROM $10
                                THEN token_version + 1 ELSE token_version END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, username, name, email, phone, document_type, document_number, role_id, restaurant_id, branch_id, supplier_id, vehicle_type, vehicle_plate, is_active, updated_at`,
      [id, name, email, phone, nextDocType, nextDocNumber, effectiveRoleId, restId, branchId, supId, vehicle_type, vehicle_plate]
    );
    
    await logAudit(req, 'update', 'user', Number(id), oldUser, result.rows[0]);
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function activateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const target = await findUserById(id);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const result = await query(
      `UPDATE users SET is_active = TRUE, token_version = token_version + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`, 
      [id]
    );
    
    await logAudit(req, 'activate', 'user', Number(id), target.rows[0], result.rows[0]);
    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function deactivateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const target = await findUserById(id);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const userToDeactivate = target.rows[0];
    if (userToDeactivate.id === req.user?.id) {
      return res.status(403).json({ error: 'No puedes desactivarte a ti mismo' });
    }
    
    if (userToDeactivate.role_id === 1) {
      const activeAdmins = await countActiveAdmins();
      if (parseInt(activeAdmins.rows[0].count, 10) <= 1) {
        return res.status(403).json({ error: 'No puedes desactivar al â”œâ•‘ltimo administrador activo' });
      }
    }
    
    const result = await query(
      `UPDATE users SET is_active = FALSE, token_version = token_version + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`, 
      [id]
    );
    
    await logAudit(req, 'deactivate', 'user', Number(id), userToDeactivate, result.rows[0]);
    emitToUser('auth:session_invalidated', Number(id), { message: 'Tu cuenta ha sido desactivada por el administrador.' });
    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function changeUserPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseâ”œâ–’a debe tener al menos 8 caracteres' });
    }
    
    const target = await findUserById(id);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const hash = await bcrypt.hash(String(password), 10);
    await updatePassword(hash, id);
    
    await logAudit(req, 'change_password', 'user', Number(id), null, { message: 'Password updated' });
    emitToUser('auth:session_invalidated', Number(id), { message: 'Tu contraseâ”œâ–’a fue actualizada por el administrador. Inicia sesiâ”œâ”‚n nuevamente.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function forceLogoutUser(req: Request, res: Response, next: NextFunction) {
  try {
    // Invalidamos el token directamente iterando su version
    await forceLogout(Number(req.params.id));
    await logAudit(req, 'force_logout', 'user', Number(req.params.id), null, { note: 'JWT successfully invalidated via token_version' });
    emitToUser('auth:session_invalidated', Number(req.params.id), { message: 'Tu sesiâ”œâ”‚n ha sido revocada por el administrador.' });
    res.json({ 
      ok: true, 
      message: 'Sesiâ”œâ”‚n cerrada con â”œÂ®xito. Los tokens actuales del usuario han sido invalidados en tiempo real.' 
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const target = await findUserById(id);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    if (target.rows[0].id === req.user?.id) {
      return res.status(403).json({ error: 'No puedes eliminarte a ti mismo' });
    }
    
    try {
      await deleteUserRow(id);
      await logAudit(req, 'delete', 'user', Number(id), target.rows[0], null);
      res.json({ ok: true });
    } catch (dbErr: any) {
      // 23503 es el câ”œâ”‚digo de PostgreSQL para foreign_key_violation
      if (dbErr.code === '23503') {
        return res.status(409).json({ error: 'No se puede eliminar el usuario porque tiene registros dependientes (pedidos, facturas, auditorâ”œÂ¡a, etc). Por favor, desactâ”œÂ¡valo en su lugar.' });
      }
      throw dbErr;
    }
  } catch (err) {
    next(err);
  }
}
