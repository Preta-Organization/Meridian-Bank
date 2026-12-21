/**
 * Where the public website lives: port 3000 in development, meridian.pretasystems.com when deployed.
 */
export const PUBLIC_SITE = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:3000' : 'https://meridian.pretasystems.com';
