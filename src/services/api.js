import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Confirme se a porta do seu backend é 5000
});

export const buscarPokemons = async (limit = 20, offset = 0) => {
  const response = await api.get(`/pokemon?limit=${limit}&offset=${offset}`);
  return response.data;
};

export default api;