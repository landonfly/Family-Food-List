// The app talks to its data through this one object. Normally that is the
// Supabase database. Setting VITE_DATA_MODE=local swaps in a browser-only
// stand-in (see localApi.js) so the app can run without a database.

import * as remoteApi from './supabaseApi'
import * as localApi from './localApi'

export const isLocalMode = import.meta.env.VITE_DATA_MODE === 'local'

export const api = isLocalMode ? localApi : remoteApi
