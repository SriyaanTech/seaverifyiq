const mode = 'development';

const backendUrl = mode === 'development' ? 'http://localhost:3000' : '';

const apiUrl = `${backendUrl}/api`;

export { mode, apiUrl };