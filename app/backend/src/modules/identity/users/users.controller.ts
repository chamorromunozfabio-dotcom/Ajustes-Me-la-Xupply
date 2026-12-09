import { Request, Response, NextFunction } from 'express';
import { query } from '../../../shared/config/db';
import bcrypt from 'bcryptjs';
import { validateDocument } from '../utils/documentValidation';
import { checkUserScope } from './users.service';
import { getRoleName, usernameExists, deactivateUserById, activateUserById, updatePassword } from './users.repository';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const params: unknown[] = [];
    let sql = `SELECT u.id, u.username, u.name, u.email, u.phone, u.document_type, u.document_number, u.is_active, u.last_login,
                      u.created_at, u.supplier_id, u.restaurant_id,
                      COALESCE(u.vehicle_type, 'moto') AS vehicle_type,
                      u.vehicle_plate,
                      r.name AS role_name, COALESCE(r.display_name, r.name) AS role_label, r.id AS role_id
               FROM users u
               JOIN roles r ON r.id = u.role_id
               WHERE 1=1`;

    if (user.role === 'proveedor_admin') {
      if (!user.supplier_id) return res.status(403).json({ error: 'No autorizado' });
      params.push(user.supplier_id);
      // Proveedor es jefe del domiciliario: solo ve domiciliarios de su empresa
      sql += ` AND r.name = 'domiciliario' AND u.supplier_id = $${params.length}`;
    } else if (user.role === 'gerente') {
      // Restaurante no gestiona empleados internos en esta versiÃ³n.
      return res.json([]);
    } else if (user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    sql += ` ORDER BY u.is_active DESC, u.created_at DESC`;

    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const { username, password, name, email, phone, document_type, document_number, role_id, vehicle_type, vehicle_plate } = req.body;
    if (!username || !password || !name || !role_id) {
      return res.status(400).json({ error: 'username, password, name y role_id son requeridos' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseÃ±a debe tener al menos 8 caracteres' });
    }

    const numericRoleId = Number(role_id);
    const allowedRoles = user.role === 'proveedor_admin'
      ? ['domiciliario']
      : user.role === 'gerente'
        ? []
        : ['admin', 'gerente', 'proveedor_admin', 'domiciliario', 'verificador'];

    const roleRow = await getRoleName(numericRoleId);
    const roleName = roleRow.rows[0]?.name;

    if (!roleName) {
      return res.status(400).json({ error: 'El role_id proporcionado no existe' });
    }

    if (!allowedRoles.includes(roleName)) {
      return res.status(403).json({ error: 'No tienes permisos para crear usuarios con ese rol' });
    }

    const exists = await usernameExists(username.trim());
    if (exists.rowCount) return res.status(409).json({ error: 'El nombre de usuario ya existe' });

    const hash = await bcrypt.hash(String(password), 10);
    let restaurantId = user.restaurant_id;
    let supplierId = user.supplier_id;
    let branchId = user.branch_id;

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

    const result = await query(
      `INSERT INTO users (username, password_hash, name, email, phone, document_type, document_number, role_id, restaurant_id, supplier_id, branch_id, vehicle_type, vehicle_plate)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id, username, name, email, phone, document_type, document_number, role_id, restaurant_id, supplier_id, vehicle_type, vehicle_plate, is_active, created_at`,
      [username.trim(), hash, name.trim(), email ? email.trim() : null, phone ? phone.trim() : null, docType, docNumber, numericRoleId, restaurantId, supplierId, branchId, vehicle_type || 'moto', vehicle_plate || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const { name, email, phone, document_type, document_number, is_active, role_id, vehicle_type, vehicle_plate } = req.body;
    
    const scope = await checkUserScope(user, req.params.id);
    if (scope.error) return res.status(scope.status).json({ error: scope.error });
    const targetUser = scope.user;

    const numericRoleId = role_id ? Number(role_id) : undefined;
    let roleName = targetUser.role_name;
    if (numericRoleId && numericRoleId !== targetUser.role_id) {
      const roleRow = await getRoleName(numericRoleId);
      roleName = roleRow.rows[0]?.name;
      const allowedRoles = user.role === 'proveedor_admin' ? ['domiciliario'] : user.role === 'gerente' ? [] : ['admin', 'gerente', 'proveedor_admin', 'domiciliario', 'verificador'];
      if (!roleName || !allowedRoles.includes(roleName)) {
        return res.status(403).json({ error: 'No puedes asignar ese rol' });
      }
    }

    const restaurantId = targetUser.restaurant_id ?? null;
    const branchId = targetUser.branch_id ?? null;
    const supplierId = targetUser.supplier_id ?? null;
    let nextDocType: string | null = targetUser.document_type ?? null;
    let nextDocNumber: string | null = targetUser.document_number ?? null;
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
          [docCheck.normalized, req.params.id]
        );
        if (dupDoc.rowCount) return res.status(409).json({ error: 'Ese nÃºmero de documento ya estÃ¡ asociado a otro usuario' });
        nextDocType = docCheck.type;
        nextDocNumber = docCheck.normalized;
      }
    }

    const result = await query(
      `UPDATE users
       SET name = COALESCE($2, name), email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           document_type = $5,
           document_number = $6,
           is_active = COALESCE($7, is_active),
           role_id = COALESCE($8, role_id),
           restaurant_id = $9,
           branch_id = $10,
           supplier_id = $11,
           vehicle_type = COALESCE($12, vehicle_type),
           vehicle_plate = COALESCE($13, vehicle_plate),
           token_version = CASE WHEN role_id IS DISTINCT FROM COALESCE($8, role_id)
                                 OR restaurant_id IS DISTINCT FROM $9
                                 OR supplier_id IS DISTINCT FROM $11
                               THEN token_version + 1 ELSE token_version END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, username, name, email, phone, document_type, document_number, role_id, restaurant_id, supplier_id, vehicle_type, vehicle_plate, is_active, created_at`,
      [req.params.id, name, email, phone, nextDocType, nextDocNumber, is_active, numericRoleId, restaurantId, branchId, supplierId, vehicle_type, vehicle_plate]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function deactivateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = await checkUserScope(req.user!, req.params.id, true);
    if (scope.error) return res.status(scope.status).json({ error: scope.error });
    
    await deactivateUserById(req.params.id);
    res.json({ ok: true, message: 'Usuario desactivado' });
  } catch (err) {
    next(err);
  }
}

export async function activateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = await checkUserScope(req.user!, req.params.id);
    if (scope.error) return res.status(scope.status).json({ error: scope.error });
    
    await activateUserById(req.params.id);
    res.json({ ok: true, message: 'Usuario activado' });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { password } = req.body;
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseÃ±a debe tener al menos 8 caracteres' });
    }
    
    const scope = await checkUserScope(req.user!, req.params.id);
    if (scope.error) return res.status(scope.status).json({ error: scope.error });
    
    const hash = await bcrypt.hash(String(password), 10);
    await updatePassword(hash, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
