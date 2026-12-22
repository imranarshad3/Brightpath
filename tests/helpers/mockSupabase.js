/**
 * In-memory chainable Supabase client mock for logical & API contract tests.
 */
export function createMockSupabase(initialTables = {}, options = {}) {
  const tables = new Map();
  for (const [name, rows] of Object.entries(initialTables)) {
    tables.set(name, rows.map((r) => ({ ...r })));
  }

  const calls = [];
  const errors = options.errors || {};
  const storageUploads = [];
  let seq = 1;

  function ensureTable(name) {
    if (!tables.has(name)) tables.set(name, []);
    return tables.get(name);
  }

  function makeBuilder(tableName) {
    const state = {
      table: tableName,
      action: 'select',
      selectCols: '*',
      selectOpts: null,
      payload: null,
      upsertOpts: null,
      filters: [],
      orders: [],
      limitVal: null,
      expectSingle: null, // 'single' | 'maybeSingle'
    };

    const builder = {
      select(cols = '*', selectOpts = null) {
        if (state.action === 'select') {
          state.selectCols = cols;
          state.selectOpts = selectOpts;
        } else {
          state.returnRows = true;
        }
        return builder;
      },
      insert(payload) {
        state.action = 'insert';
        state.payload = payload;
        return builder;
      },
      update(payload) {
        state.action = 'update';
        state.payload = payload;
        return builder;
      },
      upsert(payload, upsertOpts = {}) {
        state.action = 'upsert';
        state.payload = payload;
        state.upsertOpts = upsertOpts;
        return builder;
      },
      delete() {
        state.action = 'delete';
        return builder;
      },
      eq(col, val) {
        state.filters.push({ type: 'eq', col, val });
        return builder;
      },
      neq(col, val) {
        state.filters.push({ type: 'neq', col, val });
        return builder;
      },
      in(col, vals) {
        state.filters.push({ type: 'in', col, vals });
        return builder;
      },
      is(col, val) {
        state.filters.push({ type: 'is', col, val });
        return builder;
      },
      gte(col, val) {
        state.filters.push({ type: 'gte', col, val });
        return builder;
      },
      lte(col, val) {
        state.filters.push({ type: 'lte', col, val });
        return builder;
      },
      gt(col, val) {
        state.filters.push({ type: 'gt', col, val });
        return builder;
      },
      lt(col, val) {
        state.filters.push({ type: 'lt', col, val });
        return builder;
      },
      like(col, pattern) {
        state.filters.push({ type: 'like', col, pattern, caseInsensitive: false });
        return builder;
      },
      ilike(col, pattern) {
        state.filters.push({ type: 'like', col, pattern, caseInsensitive: true });
        return builder;
      },
      or(expression) {
        const clauses = String(expression || '')
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
          .map((part) => {
            const match = part.match(/^([^.]+)\.([^.]+)\.(.*)$/);
            if (!match) return null;
            return { col: match[1], op: match[2], val: match[3] };
          })
          .filter(Boolean);
        state.filters.push({ type: 'or', clauses });
        return builder;
      },
      range(from, to) {
        state.range = { from, to };
        return builder;
      },
      order(col, opts = {}) {
        state.orders.push({ col, ascending: opts.ascending !== false });
        return builder;
      },
      limit(n) {
        state.limitVal = n;
        return builder;
      },
      single() {
        state.expectSingle = 'single';
        return builder;
      },
      maybeSingle() {
        state.expectSingle = 'maybeSingle';
        return builder;
      },
      then(resolve, reject) {
        return execute().then(resolve, reject);
      },
    };

    async function execute() {
      calls.push({ ...state });

      const errKey = `${tableName}:${state.action}`;
      const injectedErr = errors[errKey] || errors[tableName];
      if (injectedErr) {
        return { data: null, error: injectedErr, count: null };
      }

      if (state.limitVal !== null && (!Number.isFinite(state.limitVal) || state.limitVal < 0)) {
        return { data: null, error: { message: `Invalid limit: ${state.limitVal}` }, count: null };
      }

      const rows = ensureTable(tableName);
      const matchesOne = (row, f, col, op, val) => {
        const actual = row[col];
        switch (op) {
          case 'eq':
            return actual === val;
          case 'neq':
            return actual !== val;
          case 'in':
            return Array.isArray(val) && val.includes(actual);
          case 'is':
            return val === null ? actual === null || actual === undefined : actual === val;
          case 'gte':
            return actual != null && String(actual) >= String(val);
          case 'lte':
            return actual != null && String(actual) <= String(val);
          case 'gt':
            return actual != null && String(actual) > String(val);
          case 'lt':
            return actual != null && String(actual) < String(val);
          case 'like': {
            const text = String(actual ?? '');
            const pattern = String(val ?? '')
              .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
              .replace(/%/g, '.*')
              .replace(/_/g, '.');
            return new RegExp(`^${pattern}$`, f.caseInsensitive ? 'i' : '').test(text);
          }
          default:
            return false;
        }
      };
      const matchesOneFilter = (row, f) => {
        if (f.type === 'or') {
          return f.clauses.some((c) => {
            if (c.op === 'is' && c.val === 'null') return row[c.col] == null;
            if (c.op === 'in') {
              const list = c.val.replace(/^\(|\)$/g, '').split(',').map((v) => v.replace(/^"|"$/g, ''));
              return matchesOne(row, f, c.col, 'in', list);
            }
            return matchesOne(row, f, c.col, c.op, c.val);
          });
        }
        if (f.type === 'eq') return row[f.col] === f.val;
        if (f.type === 'in') return Array.isArray(f.vals) && f.vals.includes(row[f.col]);
        if (f.type === 'is') return f.val === null ? row[f.col] == null : row[f.col] === f.val;
        return matchesOne(row, f, f.col, f.type, f.val);
      };
      const matchesFilters = (row) => state.filters.every((f) => matchesOneFilter(row, f));

      let resultData = null;

      if (state.action === 'select') {
        let matched = rows.filter(matchesFilters).map((r) => ({ ...r }));
        for (const ord of [...state.orders].reverse()) {
          matched.sort((a, b) => {
            if (a[ord.col] === b[ord.col]) return 0;
            if (a[ord.col] == null) return 1;
            if (b[ord.col] == null) return -1;
            const cmp = a[ord.col] < b[ord.col] ? -1 : 1;
            return ord.ascending ? cmp : -cmp;
          });
        }
        const totalCount = matched.length;
        if (state.limitVal !== null) {
          matched = matched.slice(0, state.limitVal);
        }
        if (state.selectOpts?.head && state.selectOpts?.count === 'exact') {
          return { data: null, count: totalCount, error: null };
        }
        const relationFields = [];
        const colsText = String(state.selectCols || '');
        const relRe = /([a-zA-Z0-9_]+)\(([^)]*)\)/g;
        let relMatch;
        while ((relMatch = relRe.exec(colsText))) {
          relationFields.push({ relation: relMatch[1], fields: relMatch[2].trim() || '*' });
        }
        if (relationFields.length) {
          matched = matched.map((row) => {
            const out = { ...row };
            for (const rel of relationFields) {
              const relatedTable = tables.get(rel.relation) || [];
              const related = relatedTable.find((candidate) => candidate.id === row[`${rel.relation}_id`]);
              if (!related) {
                out[rel.relation] = null;
              } else if (rel.fields === '*') {
                out[rel.relation] = { ...related };
              } else {
                const picked = {};
                for (const field of rel.fields.split(',').map((f) => f.trim()).filter(Boolean)) {
                  picked[field] = related[field];
                }
                out[rel.relation] = picked;
              }
            }
            return out;
          });
        }
        if (state.expectSingle === 'single') {
          if (matched.length !== 1) {
            return { data: null, error: { message: 'Row not found or multiple rows' } };
          }
          return { data: matched[0], error: null };
        }
        if (state.expectSingle === 'maybeSingle') {
          return { data: matched[0] || null, error: null };
        }
        return { data: matched, error: null, count: totalCount };
      }

      if (state.action === 'insert') {
        const items = Array.isArray(state.payload) ? state.payload : [state.payload];
        const inserted = items.map((item) => {
          const row = {
            id: item.id || `${tableName}-${seq++}`,
            created_at: item.created_at || new Date().toISOString(),
            ...item,
          };
          rows.push(row);
          return { ...row };
        });
        resultData = Array.isArray(state.payload) ? inserted : inserted[0];
        if (state.expectSingle === 'single' || state.expectSingle === 'maybeSingle') {
          return { data: inserted[0] || null, error: null };
        }
        return { data: resultData, error: null };
      }

      if (state.action === 'update') {
        const updated = [];
        for (let i = 0; i < rows.length; i += 1) {
          if (matchesFilters(rows[i])) {
            rows[i] = { ...rows[i], ...state.payload };
            updated.push({ ...rows[i] });
          }
        }
        if (state.expectSingle === 'single') {
          if (updated.length !== 1) {
            return { data: null, error: { message: 'No row updated' } };
          }
          return { data: updated[0], error: null };
        }
        if (state.expectSingle === 'maybeSingle') {
          return { data: updated[0] || null, error: null };
        }
        return { data: updated, error: null };
      }

      if (state.action === 'upsert') {
        const items = Array.isArray(state.payload) ? state.payload : [state.payload];
        const conflictCols = String(state.upsertOpts?.onConflict || '')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
        const out = [];
        for (const item of items) {
          const idx =
            conflictCols.length > 0
              ? rows.findIndex((r) => conflictCols.every((c) => r[c] === item[c]))
              : -1;
          if (idx >= 0) {
            if (!state.upsertOpts?.ignoreDuplicates) {
              rows[idx] = { ...rows[idx], ...item };
              out.push({ ...rows[idx] });
            }
          } else {
            const row = {
              id: item.id || `${tableName}-${seq++}`,
              created_at: item.created_at || new Date().toISOString(),
              ...item,
            };
            rows.push(row);
            out.push({ ...row });
          }
        }
        if (state.expectSingle === 'single' || state.expectSingle === 'maybeSingle') {
          return { data: out[0] || null, error: null };
        }
        return { data: Array.isArray(state.payload) ? out : out[0], error: null };
      }

      if (state.action === 'delete') {
        const remaining = [];
        const deleted = [];
        for (const r of rows) {
          if (matchesFilters(r)) deleted.push(r);
          else remaining.push(r);
        }
        tables.set(tableName, remaining);
        return { data: deleted, error: null };
      }

      return { data: null, error: null };
    }

    return builder;
  }

  return {
    tables,
    calls,
    storageUploads,
    async rpc(name, args) {
      calls.push({ action: 'rpc', name, args });
      const fail = (message) => ({ data: null, error: { message } });
      if (name !== 'settle_fee_invoice') return fail('Unknown RPC');
      const fee = ensureTable('fees').find((row) => row.id === args.p_fee_id);
      if (!fee || fee.student_id !== args.p_student_id || Number(fee.amount) !== args.p_amount) {
        return fail('invoice_changed');
      }
      const payment = args.p_session_id
        ? ensureTable('fee_payments').find((row) => row.provider_session_id === args.p_session_id && row.provider === 'stripe')
        : null;
      if (args.p_session_id && (!payment || payment.fee_id !== fee.id ||
          payment.student_id !== fee.student_id || Number(payment.amount) !== args.p_amount)) {
        return fail('payment_invoice_mismatch');
      }
      if (fee.status === 'Paid' || payment?.status === 'Completed') {
        return { data: { alreadyPaid: true, fee: { ...fee }, payment: payment && { ...payment } }, error: null };
      }
      const error = errors['fee_transactions:insert'] || errors['fees:update'] ||
        (payment && errors['fee_payments:update']);
      if (error) return { data: null, error };
      const transaction = {
        id: `fee_transactions-${seq++}`,
        fee_id: fee.id,
        student_id: fee.student_id,
        amount: args.p_amount,
        method: args.p_method,
        reference: args.p_reference,
        status: 'Completed',
        paid_at: args.p_paid_at,
      };
      ensureTable('fee_transactions').push(transaction);
      Object.assign(fee, { status: 'Paid', paid_at: args.p_paid_at });
      if (payment) Object.assign(payment, {
        status: 'Completed',
        paid_at: args.p_paid_at,
        provider_payment_id: args.p_provider_payment_id,
      });
      return { data: { alreadyPaid: false, fee: { ...fee }, transaction, payment: payment && { ...payment } }, error: null };
    },
    from: (tableName) => makeBuilder(tableName),
    storage: {
      from: (bucket) => ({
        async upload(filePath, file) {
          if (errors.storageUpload) return { data: null, error: errors.storageUpload };
          storageUploads.push({ bucket, filePath, file });
          return { data: { path: filePath }, error: null };
        },
        async createSignedUrl(filePath, expiresIn) {
          if (errors.storageSign) return { data: null, error: errors.storageSign };
          return {
            data: { signedUrl: `https://storage.mock/${bucket}/${filePath}?ttl=${expiresIn}` },
            error: null,
          };
        },
        async remove(filePaths) {
          if (errors.storageRemove) return { data: null, error: errors.storageRemove };
          const list = Array.isArray(filePaths) ? filePaths : [filePaths];
          return { data: list.map((path) => ({ name: path })), error: null };
        },
      }),
    },
  };
}
