import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { query, pool, hasCustomDbUrl } from '../../../shared/config/db';
import { signToken } from '../../../shared/middleware/auth';
import { emitToUser } from '../../../shared/lib/realtime';
import { logAudit } from '../../../shared/lib/audit';
import { ensureServerInitialized } from '../../../shared/lib/migrations';
import { isEntityType, randomVerificationToken, validateNit } from '../utils/verification';
import { validateDocument } from '../utils/documentValidation';
import { notifyReviewers, sendRegistrationReceived } from '../utils/verificationEmails';
import { buildPayload, permissionsForRole } from './auth.service';
import { findUserByUsername, findDuplicateNit, findDuplicateEmail, findDuplicateDocument, updateLastLogin, getRoles, incrementTokenVersion, getPasswordHash, updatePassword, getRestaurantTenant, getSupplierTenant, updateSubscriptionPlan } from './auth.repository';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { password, name, email, phone, type, category, city, department, address } = req.body;
    const username = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const nitCheck = validateNit(req.body.nit);
    const legalRepName = String(req.body.legal_rep_name ?? '').trim();
    const documentTypeInput = req.body.document_type ?? 'CC';
    const documentNumberInput = req.body.document_number ?? req.body.legal_rep_document ?? '';
    const docCheck = validateDocument(documentTypeInput, documentNumberInput);

    if (!username || !password || !name) {
      return res.status(400).json({ error: 'username, password y name son requeridos' });
    }
    // Evita usuarios con espacios o caracteres de control (rompen el login y la auditoría).
    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      return res.status(400).json({
        error: 'El usuario debe tener entre 3 y 40 caracteres: letras minúsculas, números, punto, guion o guion bajo',
      });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email))) {
      return res.status(400).json({ error: 'El correo corporativo es obligatorio y debe ser válido' });
    }
    if (!isEntityType(type)) {
      return res.status(400).json({ error: 'type debe ser restaurante o proveedor' });
    }
    if (!nitCheck.ok) {
      return res.status(400).json({ error: nitCheck.reason || 'NIT no válido' });
    }
    if (!String(address ?? '').trim()) {
      return res.status(400).json({ error: 'La dirección de la empresa es obligatoria' });
    }
    if (!String(city ?? '').trim()) {
      return res.status(400).json({ error: 'La ciudad es obligatoria' });
    }
    if (!legalRepName) {
      return res.status(400).json({ error: 'El nombre del representante legal es obligatorio' });
    }
    if (!docCheck.ok || !docCheck.normalized || !docCheck.type) {
      return res.status(400).json({ error: docCheck.reason || 'El documento de identidad no es válido' });
    }

    const legalRepDocument = docCheck.normalized;
    const nit = nitCheck.formatted!;
    const table = type === 'proveedor' ? 'suppliers' : 'restaurants';

    const exists = await findUserByUsername(username);
    if (exists.rowCount) return res.status(409).json({ error: 'El usuario ya existe' });

    const duplicateDocument = await findDuplicateDocument(legalRepDocument);
    if (duplicateDocument.rowCount) {
      return res.status(409).json({ error: 'Ese número de documento ya está asociado a una cuenta.' });
    }

    const duplicateNit = await findDuplicateNit(table, nit);
    if (duplicateNit.rowCount) {
      return res.status(409).json({ error: `Ya existe una cuenta registrada con el NIT ${nit}` });
    }

    const duplicateEmail = await findDuplicateEmail(String(email).trim());
    if (Number(duplicateEmail.rows[0]?.count ?? 0) > 0) {
      return res.status(409).json({ error: 'Ese correo ya está asociado a una cuenta. Usa uno diferente o inicia sesión.' });
    }

    const hash = await bcrypt.hash(String(password), 10);
    const roleId = type === 'proveedor' ? 4 : 2;
    const roleName = type === 'proveedor' ? 'proveedor_admin' : 'gerente';
    let restaurantId: number | null = null;
    let supplierId: number | null = null;
    let branchId: number | null = null;
    const verificationToken = randomVerificationToken();

    // Entidad + sede + usuario se crean en una sola transacción: si algo falla,
    // no queda una empresa huérfana ni un usuario sin inquilino.
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      if (type === 'proveedor') {
        const supplier = await client.query(
          `INSERT INTO suppliers
             (name, nit, email, phone, category, address, city, legal_rep_name, legal_rep_document,
              verification_status, verification_token, submitted_at, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pendiente',$10,CURRENT_TIMESTAMP,FALSE)
           RETURNING id`,
          [
            name,
            nit,
            String(email).trim(),
            phone || null,
            category || 'Abarrotes y General',
            String(address).trim(),
            String(city).trim(),
            legalRepName,
            legalRepDocument,
            verificationToken,
          ]
        );
        supplierId = supplier.rows[0].id;
      } else {
        const restaurant = await client.query(
          `INSERT INTO restaurants
             (name, nit, email, phone, category, address, city, department, legal_rep_name, legal_rep_document,
              verification_status, verification_token, submitted_at, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pendiente',$11,CURRENT_TIMESTAMP,FALSE)
           RETURNING id`,
          [
            name,
            nit,
            String(email).trim(),
            phone || null,
            category || 'Latino & Comida Típica',
            String(address).trim(),
            String(city).trim(),
            String(department ?? 'Santander').trim() || 'Santander',
            legalRepName,
            legalRepDocument,
            verificationToken,
          ]
        );
        restaurantId = restaurant.rows[0].id;
        // Se crea la sede principal. El propietario queda como 'gerente' (rol 2),
        // nunca como administrador global de la plataforma.
        const branch = await client.query(
          `INSERT INTO branches (restaurant_id, name, is_main) VALUES ($1, 'Sede Principal', TRUE) RETURNING id`,
          [restaurantId]
        );
        branchId = branch.rows[0].id;
      }

      // La cuenta nace inactiva: no puede iniciar sesión hasta la aprobación.
      await client.query(
        `INSERT INTO users
           (username, password_hash, name, email, phone, document_type, document_number, role_id, restaurant_id, supplier_id, branch_id, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,FALSE)`,
        [
          username,
          hash,
          name,
          String(email).trim(),
          phone || null,
          docCheck.type,
          docCheck.normalized,
          roleId,
          restaurantId,
          supplierId,
          branchId,
        ]
      );

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }

    await logAudit(
      req,
      'register_pending_verification',
      type === 'proveedor' ? 'supplier' : 'restaurant',
      type === 'proveedor' ? supplierId! : restaurantId!,
      null,
      { username, role: roleName, name, nit, email }
    );

    void sendRegistrationReceived({
      kind: type,
      name,
      email: String(email).trim(),
      token: verificationToken,
    }).catch((err) => console.warn('[Auth Register] No se pudo enviar la confirmación:', err));

    void notifyReviewers({
      kind: type,
      name,
      nit,
      city: String(city).trim(),
      applicant: name,
      token: verificationToken,
    }).catch((err) => console.warn('[Auth Register] No se pudo avisar al equipo:', err));

    res.status(201).json({
      pending: true,
      entity_type: type,
      name,
      verification_status: 'pendiente',
      verification_token: verificationToken,
      message:
        'Registro recibido. La cuenta queda en revisión hasta que un verificador apruebe los documentos.',
    });
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === '23505') {
      return res.status(409).json({ error: 'Ya existe una cuenta con esos datos (NIT o correo duplicado).' });
    }
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const identifier = String(req.body.identifier ?? req.body.username ?? '').trim();
    const { password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Usuario/correo/documento y contraseña son requeridos' });
    }

    if (process.env.VERCEL === '1' && !hasCustomDbUrl) {
      return res.status(500).json({
        error: 'Base de datos no configurada en Vercel',
        detail: 'Falta configurar la variable DATABASE_URL en Settings -> Environment Variables de tu proyecto en Vercel con la URL de Neon.',
      });
    }

    let result;
    const loginSql = `SELECT u.*, r.name AS role,
                             COALESCE(rest.verification_status, sup.verification_status) AS entity_verification_status,
                             COALESCE(rest.verification_reason, sup.verification_reason) AS entity_verification_reason,
                             COALESCE(rest.verification_token, sup.verification_token) AS entity_verification_token
                        FROM users u
                        JOIN roles r ON r.id = u.role_id
                        LEFT JOIN restaurants rest ON rest.id = u.restaurant_id
                        LEFT JOIN suppliers sup ON sup.id = u.supplier_id
                       WHERE LOWER(u.username) = LOWER($1)
                          OR LOWER(u.email) = LOWER($1)
                          OR UPPER(u.document_number) = UPPER($1)
                       ORDER BY u.id ASC
                       LIMIT 2`;
    try {
      result = await query(loginSql, [identifier]);
    } catch (queryErr: any) {
      console.error('[Auth Login] Error de base de datos', queryErr?.code || queryErr?.message);
      if (queryErr?.message?.includes('users') || queryErr?.code === '42P01') {
        console.warn('[Auth Login] Tabla users no encontrada. Inicializando BD y reintentando...');
        try {
          await ensureServerInitialized();
          result = await query(loginSql, [identifier]);
        } catch (initErr: any) {
          console.error('[Auth Login] Error inicializando esquema', initErr?.code || initErr?.message);
          return res.status(500).json({ error: 'Error interno del servidor' });
        }
      } else {
        // Nunca devolver el mensaje crudo del driver (filtra host, tablas, etc.).
        return res.status(500).json({ error: 'Error interno del servidor' });
      }
    }
    const row = result.rows[0];
    if (!row) return res.status(401).json({ error: 'Credenciales inválidas' });

    let ok = false;
    try {
      ok = await bcrypt.compare(String(password), row.password_hash);
    } catch {
      // Hash corrupto o inválido (p. ej. datos semilla antiguos): no autenticar.
      ok = false;
    }
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

    // La contraseña es correcta: ahora sí se puede informar el estado de la
    // verificación sin filtrar la existencia de cuentas a terceros.
    const verificationStatus = row.entity_verification_status as string | null;
    if (verificationStatus && verificationStatus !== 'verificado') {
      const pending = verificationStatus === 'pendiente';
      const correction = verificationStatus === 'subsanacion';
      return res.status(403).json({
        code: pending ? 'VERIFICATION_PENDING' : correction ? 'VERIFICATION_CORRECTION' : 'VERIFICATION_REJECTED',
        verification_status: verificationStatus,
        verification_reason: row.entity_verification_reason ?? null,
        verification_token: row.entity_verification_token ?? null,
        error: pending
          ? 'Tu cuenta está en revisión. Te avisaremos por correo cuando un verificador la apruebe.'
          : correction
          ? 'Necesitamos que corrijas documentos antes de activar tu cuenta. Revisa el correo que te enviamos.'
          : `Tu registro no fue aprobado. Motivo: ${row.entity_verification_reason || 'no especificado'}`,
      });
    }

    if (!row.is_active) return res.status(401).json({ error: 'Credenciales inválidas' });

    const permissions = await permissionsForRole(row.role, row.role_id);
    await updateLastLogin(row.id);
    await logAudit(req, 'login', 'user', row.id, null, { username: row.username, role: row.role, name: row.name });
    res.json({
      token: signToken(buildPayload(row)),
      user: {
        ...buildPayload(row),
        name: row.name ?? null,
        email: row.email ?? null,
        phone: row.phone ?? null,
        document_type: row.document_type ?? null,
        document_number: row.document_number ?? null,
        vehicle_type: row.vehicle_type ?? null,
        vehicle_plate: row.vehicle_plate ?? null,
        permissions,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const [permissions, profile] = await Promise.all([
      permissionsForRole(user.role, user.role_id),
      query(
        'SELECT name, email, phone, document_type, document_number, vehicle_type, vehicle_plate FROM users WHERE id = $1',
        [user.id]
      ),
    ]);
    res.json({ ...user, ...(profile.rows[0] ?? {}), permissions });
  } catch (err) {
    next(err);
  }
}

const SELF_VEHICLE_TYPES = new Set(['moto', 'camion', 'furgon', 'camioneta']);

/** Actualiza el perfil propio. El rol y el inquilino nunca se modifican aquí. */
export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const body = req.body ?? {};
    const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);

    const updates: string[] = [];
    const values: unknown[] = [];
    const set = (column: string, value: unknown) => {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    };

    if (has('name')) {
      const name = String(body.name ?? '').trim();
      if (!name) return res.status(400).json({ error: 'El nombre es requerido' });
      if (name.length > 200) {
        return res.status(400).json({ error: 'El nombre no puede superar 200 caracteres' });
      }
      set('name', name);
    }

    if (has('email')) {
      const email = String(body.email ?? '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Correo electrónico inválido' });
      }
      if (email.length > 200) {
        return res.status(400).json({ error: 'El correo no puede superar 200 caracteres' });
      }
      set('email', email || null);
    }

    if (has('phone')) {
      const phone = String(body.phone ?? '').trim();
      if (phone.length > 20) {
        return res.status(400).json({ error: 'El teléfono no puede superar 20 caracteres' });
      }
      set('phone', phone || null);
    }

    if (has('document_type') || has('document_number')) {
      const rawNumber = String(body.document_number ?? '').trim();
      if (!rawNumber) {
        set('document_type', null);
        set('document_number', null);
      } else {
        const docCheck = validateDocument(body.document_type ?? 'CC', rawNumber);
        if (!docCheck.ok || !docCheck.type || !docCheck.normalized) {
          return res.status(400).json({ error: docCheck.reason || 'Documento inválido' });
        }
        const dupDoc = await query(
          'SELECT id FROM users WHERE UPPER(document_number) = UPPER($1) AND id <> $2',
          [docCheck.normalized, user.id]
        );
        if (dupDoc.rowCount) {
          return res.status(409).json({ error: 'Ese número de documento ya está asociado a otra cuenta.' });
        }
        set('document_type', docCheck.type);
        set('document_number', docCheck.normalized);
      }
    }

    // El vehículo propio solo aplica a domiciliarios; el resto de roles lo
    // gestiona un administrador o el proveedor.
    if (user.role === 'domiciliario') {
      if (has('vehicle_type')) {
        const value = body.vehicle_type;
        if (value === null || value === '' || value === 'ninguno') {
          set('vehicle_type', null);
        } else if (SELF_VEHICLE_TYPES.has(String(value))) {
          set('vehicle_type', String(value));
        } else {
          return res.status(400).json({ error: 'Tipo de vehículo inválido' });
        }
      }

      if (has('vehicle_plate')) {
        const plate = String(body.vehicle_plate ?? '').trim().toUpperCase();
        if (plate.length > 50) {
          return res.status(400).json({ error: 'La placa no puede superar 50 caracteres' });
        }
        set('vehicle_plate', plate || null);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ error: 'No hay cambios para guardar' });
    }

    values.push(user.id);
    const result = await query(
      `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${values.length}
        RETURNING id, username, name, email, phone, vehicle_type, vehicle_plate`,
      values
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });

    await logAudit(req, 'update_profile', 'user', user.id, null, { fields: Object.keys(body) });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function roles(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getRoles();
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

export async function tenantInfo(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    if (user.restaurant_id) {
      const r = await getRestaurantTenant(user.restaurant_id);
      if (r.rowCount) return res.json({ type: 'restaurant', ...r.rows[0] });
    }
    if (user.supplier_id) {
      const s = await getSupplierTenant(user.supplier_id);
      if (s.rowCount) return res.json({ type: 'supplier', subscription_plan: 'premium', ...s.rows[0] });
    }
    res.json({ type: 'platform', name: 'Xupply', subscription_plan: 'premium' });
  } catch (err) {
    next(err);
  }
}

export async function subscriptionPlan(req: Request, res: Response, next: NextFunction) {
  try {
    // Un gerente NO puede cambiar su propio plan: eso permitía obtener el plan
    // premium gratis. Solo un administrador de plataforma puede asignarlo.
    const user = req.user!;
    const { plan, restaurant_id } = req.body;
    if (!['basico', 'medio', 'premium'].includes(plan)) {
      return res.status(400).json({ error: 'Plan inválido. Opciones: basico, medio, premium' });
    }
    const targetRestaurantId = restaurant_id ? Number(restaurant_id) : user.restaurant_id;
    if (!targetRestaurantId) {
      return res.status(400).json({ error: 'restaurant_id es requerido' });
    }
    const updated = await updateSubscriptionPlan(plan, targetRestaurantId);
    if (!updated.rowCount) return res.status(404).json({ error: 'Restaurante no encontrado' });
    await logAudit(req, 'update_plan', 'restaurant', targetRestaurantId, null, { plan });
    res.json({ ok: true, plan, restaurant_id: targetRestaurantId });
  } catch (err) {
    next(err);
  }
}

/** Cierre de sesión real: invalida los tokens emitidos para este usuario. */
export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    await incrementTokenVersion(user.id);
    await logAudit(req, 'logout', 'user', user.id, null, null);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/** Cambio de contraseña por el propio usuario (antes solo el admin podía). */
export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user!;
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'current_password y new_password son requeridos' });
    }
    if (String(new_password).length < 10) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 10 caracteres' });
    }
    if (String(new_password) === String(current_password)) {
      return res.status(400).json({ error: 'La nueva contraseña debe ser distinta a la actual' });
    }
    const row = await getPasswordHash(user.id);
    if (!row.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    const ok = await bcrypt.compare(String(current_password), row.rows[0].password_hash).catch(() => false);
    if (!ok) return res.status(401).json({ error: 'La contraseña actual no es correcta' });
    const hash = await bcrypt.hash(String(new_password), 10);
    await updatePassword(hash, user.id);
    await logAudit(req, 'change_password', 'user', user.id, null, { self: true });
    res.json({ ok: true, message: 'Contraseña actualizada. Inicia sesión nuevamente.' });
  } catch (err) {
    next(err);
  }
}

export async function notifyMe(req: Request, res: Response) {
  const user = req.user!;
  emitToUser('notification:created', user.id, { message: 'Canal de notificaciones activo' });
  res.json({ ok: true });
}
