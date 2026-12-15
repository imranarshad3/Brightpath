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
      in(col, vals) {
        state.filters.push({ type: 'in', col, vals });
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
      const matchesFilters = (row) =>
        state.filters.every((f) => {
          if (f.type === 'eq') return row[f.col] === f.val;
          if (f.type === 'in') return Array.isArray(f.vals) && f.vals.includes(row[f.col]);
          return true;
        });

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
      }),
    },
  };
}
