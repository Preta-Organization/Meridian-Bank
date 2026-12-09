/**
 * Where the public website lives. In development it runs on port 3000. For production, set it
 * once the domain is decided (open question in the plan doc).
 */
export const PUBLIC_SITE = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:3000' : '/';
